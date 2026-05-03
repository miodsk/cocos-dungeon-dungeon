import {_decorator,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {CONTROLLER_ENUM, DIRECTION_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {PlayerStateMachine} from "db://assets/Scripts/Player/PlayerStateMachine";
import {EntityManager} from "db://assets/Base/EntityManager";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";
import {IEntity} from "db://assets/Levels";


const {ccclass, property} = _decorator;

@ccclass('PlayerManager')
export class PlayerManager extends EntityManager {

    targetX: number = 0
    targetY: number = 0
    isMoving: boolean = false
    private readonly speed = 1 / 10

    async init(params: IEntity) {
        // PlayerManager 是“输入 + 位置 + 碰撞”这一层。
        // 真正负责角色动画切换的是 PlayerStateMachine。
        this.fsm = this.addComponent(PlayerStateMachine)
        await this.fsm.init()
        await super.init({
            x: params.x,
            y: params.y,
            direction: params.direction,
            state: params.state,
            type: params.type,
            id: 'player'
        })
        this.targetX = this.x
        this.targetY = this.y
        DataManagerInstance.player = this

        // 输入事件会先进 inputHandle()，先判断能不能做，再真正 move()
        EventManagerInstance.on(EVENT_ENUM.PLAYER_CTRL, this.inputHandle, this)
        EventManagerInstance.on(EVENT_ENUM.ATTACK_PLAYER, this.dead, this)
    }

    onDestroy() {
        super.onDestroy()
        EventManagerInstance.off(EVENT_ENUM.PLAYER_CTRL, this.inputHandle, this)
        EventManagerInstance.off(EVENT_ENUM.ATTACK_PLAYER, this.dead, this)
    }

    update(deltaTime: number) {
        // 每帧把当前位置往 targetX/targetY 插值推进
        this.updateXY()
        super.update(deltaTime)
    }

    updateXY() {
        // x / y 是当前连续位置；targetX / targetY 是目标格子坐标。
        // 这里通过 speed 做平滑移动，而不是瞬移。
        if (this.targetX < this.x) {
            this.x -= this.speed
        } else if (this.targetX > this.x) {
            this.x += this.speed
        }

        if (this.targetY < this.y) {
            this.y -= this.speed
        } else if (this.targetY > this.y) {
            this.y += this.speed
        }
        if ((Math.abs(this.targetX - this.x) < this.speed) && (Math.abs(this.targetY - this.y) < this.speed) && this.isMoving) {
            this.isMoving = false
            this.x = this.targetX
            this.y = this.targetY
            EventManagerInstance.emit(EVENT_ENUM.PLAYER_MOVE_END)
        }

        // 玩家节点实际放到地图上的位置。
        // 因为玩家素材比 tile 大，所以这里做了 1.5 格的偏移来让角色中心落在 tile 中心附近。

    }

    private blockFront() {
        this.state = ENTITY_STATE_ENUM.BLOCKFRONT
        return true
    }

    private blockTurnLeft() {
        this.state = ENTITY_STATE_ENUM.BLOCKTURNLEFT
        return true
    }

    private blockTurnRight() {
        this.state = ENTITY_STATE_ENUM.BLOCKTURNRIGHT
        return true
    }

    private isForwardMove(inputDirection: CONTROLLER_ENUM) {
        return (inputDirection as string) === this.direction
    }

    private getMoveOffset(inputDirection: CONTROLLER_ENUM) {
        switch (inputDirection) {
            case CONTROLLER_ENUM.TOP:
                return {dx: 0, dy: -1}
            case CONTROLLER_ENUM.BOTTOM:
                return {dx: 0, dy: 1}
            case CONTROLLER_ENUM.LEFT:
                return {dx: -1, dy: 0}
            case CONTROLLER_ENUM.RIGHT:
                return {dx: 1, dy: 0}
            default:
                return {dx: 0, dy: 0}
        }
    }

    private isOutOfBounds(x: number, y: number) {
        return x < 0 || y < 0 || x >= DataManagerInstance.mapColCount || y >= DataManagerInstance.mapRowCount
    }

    private blockMove(inputDirection: CONTROLLER_ENUM) {
        switch (inputDirection) {
            case CONTROLLER_ENUM.TOP:
                switch (this.direction) {
                    case DIRECTION_ENUM.TOP:
                        this.state = ENTITY_STATE_ENUM.BLOCKFRONT
                        break
                    case DIRECTION_ENUM.BOTTOM:
                        this.state = ENTITY_STATE_ENUM.BLOCKBACK
                        break
                    case DIRECTION_ENUM.LEFT:
                        this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
                        break
                    case DIRECTION_ENUM.RIGHT:
                        this.state = ENTITY_STATE_ENUM.BLOCKLEFT
                        break
                }
                break
            case CONTROLLER_ENUM.BOTTOM:
                switch (this.direction) {
                    case DIRECTION_ENUM.TOP:
                        this.state = ENTITY_STATE_ENUM.BLOCKBACK
                        break
                    case DIRECTION_ENUM.BOTTOM:
                        this.state = ENTITY_STATE_ENUM.BLOCKFRONT
                        break
                    case DIRECTION_ENUM.LEFT:
                        this.state = ENTITY_STATE_ENUM.BLOCKLEFT
                        break
                    case DIRECTION_ENUM.RIGHT:
                        this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
                        break
                }
                break
            case CONTROLLER_ENUM.LEFT:
                switch (this.direction) {
                    case DIRECTION_ENUM.TOP:
                        this.state = ENTITY_STATE_ENUM.BLOCKLEFT
                        break
                    case DIRECTION_ENUM.BOTTOM:
                        this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
                        break
                    case DIRECTION_ENUM.LEFT:
                        this.state = ENTITY_STATE_ENUM.BLOCKFRONT
                        break
                    case DIRECTION_ENUM.RIGHT:
                        this.state = ENTITY_STATE_ENUM.BLOCKBACK
                        break
                }
                break
            case CONTROLLER_ENUM.RIGHT:
                switch (this.direction) {
                    case DIRECTION_ENUM.TOP:
                        this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
                        break
                    case DIRECTION_ENUM.BOTTOM:
                        this.state = ENTITY_STATE_ENUM.BLOCKLEFT
                        break
                    case DIRECTION_ENUM.LEFT:
                        this.state = ENTITY_STATE_ENUM.BLOCKBACK
                        break
                    case DIRECTION_ENUM.RIGHT:
                        this.state = ENTITY_STATE_ENUM.BLOCKFRONT
                        break
                }
                break
        }
        return true
    }

    inputHandle(inputDirection: CONTROLLER_ENUM) {
        // 输入处理分两步：
        // 1. willBlock：判断这次操作是否被地形阻挡
        // 2. move：如果不阻挡，再修改 target 或方向/状态
        
        if (this.state === ENTITY_STATE_ENUM.DEAD || this.state === ENTITY_STATE_ENUM.AIRDEAD) return
        const id = this.willAttack(inputDirection)
        if (id) {
            EventManagerInstance.emit(EVENT_ENUM.RECORD_STEP)
            this.state = ENTITY_STATE_ENUM.ATTACK
            EventManagerInstance.emit(EVENT_ENUM.PLAYER_MOVE_END)
            EventManagerInstance.emit(EVENT_ENUM.ATTACK_ENEMY, id)
            return
        }
        if (this.willBlock(inputDirection)) return

        this.move(inputDirection)
    }

    willBlock(inputDirection: CONTROLLER_ENUM): boolean {
        // 这里的职责不是“真正移动”，而是只做碰撞/转身可行性判断。
        const {targetX: currentX, targetY: currentY, direction} = this
        const tileInfo = DataManagerInstance.tileInfo
        const bursts = DataManagerInstance.bursts.filter(burst => burst.state !== ENTITY_STATE_ENUM.DEAD)

        switch (inputDirection) {
            case CONTROLLER_ENUM.TOP:
                const topOffset = this.getMoveOffset(inputDirection)
                const topPlayerNextX = currentX + topOffset.dx
                const topPlayerNextY = currentY + topOffset.dy
                console.log('玩家朝上移动', '玩家目标位置', topPlayerNextX, topPlayerNextY)

                for (const burst of bursts) {
                    const {x: burstX, y: burstY} = burst
                    const topWeaponNextX = currentX + topOffset.dx * 2
                    const topWeaponNextY = currentY + topOffset.dy * 2
                    const topWeaponNextTile = tileInfo[topWeaponNextX][topWeaponNextY]
                    if (this.isForwardMove(inputDirection)) {
                        if ((burstX === topPlayerNextX && burstY === topPlayerNextY) && (!topWeaponNextTile || topWeaponNextTile.turnAble)
                        ) {
                            return false
                        }
                    } else {
                        if (burstX === topPlayerNextX && burstY === topPlayerNextY) {
                            return false
                        }
                    }

                }
                if (this.isOutOfBounds(topPlayerNextX, topPlayerNextY)) {
                    console.log('玩家朝上移动被阻挡，原因：角色越界')
                    return this.blockMove(inputDirection)
                }
                const topPlayerNextTile = tileInfo[topPlayerNextX][topPlayerNextY]
                if (!topPlayerNextTile || !topPlayerNextTile.moveAble) {
                    return this.blockMove(inputDirection)
                }
                if (this.isForwardMove(inputDirection)) {
                    const topWeaponNextX = currentX + topOffset.dx * 2
                    const topWeaponNextY = currentY + topOffset.dy * 2
                    if (this.isOutOfBounds(topWeaponNextX, topWeaponNextY)) {
                        console.log('玩家朝上移动被阻挡，原因：武器越界')
                        return this.blockMove(inputDirection)
                    }
                    const topWeaponNextTile = tileInfo[topWeaponNextX][topWeaponNextY]
                    if (topWeaponNextTile && !topWeaponNextTile.turnAble) {
                        return this.blockMove(inputDirection)
                    }
                }
                break
            case CONTROLLER_ENUM.TURN_LEFT:
                // 左转时玩家中心点不变，变化的是朝向。
                // 这里通过 nextX / nextY 去检查“左转会扫到的周边格子”是否允许 turn。
                console.log('玩家左转', '玩家当前朝向', direction)
                let nextX: number
                let nextY: number
                if (direction == DIRECTION_ENUM.TOP) {
                    nextX = currentX - 1
                    nextY = currentY - 1
                } else if (direction == DIRECTION_ENUM.BOTTOM) {
                    nextX = currentX + 1
                    nextY = currentY + 1
                } else if (direction == DIRECTION_ENUM.LEFT) {
                    nextX = currentX - 1
                    nextY = currentY + 1
                } else if (direction == DIRECTION_ENUM.RIGHT) {
                    nextX = currentX + 1
                    nextY = currentY - 1
                }
                if ((!tileInfo[currentX][nextY] || tileInfo[currentX][nextY].turnAble) && (!tileInfo[nextX][currentY]
                    || tileInfo[nextX][currentY].turnAble) && (!tileInfo[nextX][nextY]
                    || tileInfo[nextX][nextY].turnAble)) {
                } else {
                    return this.blockTurnLeft()
                }
                break
            case CONTROLLER_ENUM.BOTTOM:
                const bottomOffset = this.getMoveOffset(inputDirection)
                const bottomPlayerNextX = currentX + bottomOffset.dx
                const bottomPlayerNextY = currentY + bottomOffset.dy
                console.log('玩家朝下移动', '玩家目标位置', bottomPlayerNextX, bottomPlayerNextY)

                for (const burst of bursts) {
                    const {x: burstX, y: burstY} = burst
                    const bottomWeaponNextX = currentX + bottomOffset.dx * 2
                    const bottomWeaponNextY = currentY + bottomOffset.dy * 2
                    const bottomWeaponNextTile = tileInfo[bottomWeaponNextX]?.[bottomWeaponNextY]
                    if (this.isForwardMove(inputDirection)) {
                        if ((burstX === bottomPlayerNextX && burstY === bottomPlayerNextY) && (!bottomWeaponNextTile || bottomWeaponNextTile.turnAble)
                        ) {
                            return false
                        }
                    } else {
                        if (burstX === bottomPlayerNextX && burstY === bottomPlayerNextY) {
                            return false
                        }
                    }

                }
                if (this.isOutOfBounds(bottomPlayerNextX, bottomPlayerNextY)) {
                    console.log('玩家朝下移动被阻挡，原因：角色越界')
                    return this.blockMove(inputDirection)
                }
                const bottomPlayerNextTile = tileInfo[bottomPlayerNextX][bottomPlayerNextY]
                if (!bottomPlayerNextTile || !bottomPlayerNextTile.moveAble) {
                    return this.blockMove(inputDirection)
                }
                if (this.isForwardMove(inputDirection)) {
                    const bottomWeaponNextX = currentX + bottomOffset.dx * 2
                    const bottomWeaponNextY = currentY + bottomOffset.dy * 2
                    if (this.isOutOfBounds(bottomWeaponNextX, bottomWeaponNextY)) {
                        console.log('玩家朝下移动被阻挡，原因：武器越界')
                        return this.blockMove(inputDirection)
                    }
                    const bottomWeaponNextTile = tileInfo[bottomWeaponNextX][bottomWeaponNextY]
                    if (bottomWeaponNextTile && !bottomWeaponNextTile.turnAble) {
                        return this.blockMove(inputDirection)
                    }
                }
                break
            case CONTROLLER_ENUM.LEFT:
                const leftOffset = this.getMoveOffset(inputDirection)
                const leftPlayerNextX = currentX + leftOffset.dx
                const leftPlayerNextY = currentY + leftOffset.dy
                console.log('玩家朝左移动', '玩家目标位置', leftPlayerNextX, leftPlayerNextY)

                for (const burst of bursts) {
                    const {x: burstX, y: burstY} = burst
                    const leftWeaponNextX = currentX + leftOffset.dx * 2
                    const leftWeaponNextY = currentY + leftOffset.dy * 2
                    const leftWeaponNextTile = tileInfo[leftWeaponNextX]?.[leftWeaponNextY]
                    if (this.isForwardMove(inputDirection)) {
                        if ((burstX === leftPlayerNextX && burstY === leftPlayerNextY) && (!leftWeaponNextTile || leftWeaponNextTile.turnAble)
                        ) {
                            return false
                        }
                    } else {
                        if (burstX === leftPlayerNextX && burstY === leftPlayerNextY) {
                            return false
                        }
                    }

                }
                if (this.isOutOfBounds(leftPlayerNextX, leftPlayerNextY)) {
                    console.log('玩家朝左移动被阻挡，原因：角色越界')
                    return this.blockMove(inputDirection)
                }
                const leftPlayerNextTile = tileInfo[leftPlayerNextX][leftPlayerNextY]
                if (!leftPlayerNextTile || !leftPlayerNextTile.moveAble) {
                    return this.blockMove(inputDirection)
                }
                if (this.isForwardMove(inputDirection)) {
                    const leftWeaponNextX = currentX + leftOffset.dx * 2
                    const leftWeaponNextY = currentY + leftOffset.dy * 2
                    if (this.isOutOfBounds(leftWeaponNextX, leftWeaponNextY)) {
                        console.log('玩家朝左移动被阻挡，原因：武器越界')
                        return this.blockMove(inputDirection)
                    }
                    const leftWeaponNextTile = tileInfo[leftWeaponNextX][leftWeaponNextY]
                    if (leftWeaponNextTile && !leftWeaponNextTile.turnAble) {
                        return this.blockMove(inputDirection)
                    }
                }
                break
            case CONTROLLER_ENUM.RIGHT:
                const rightOffset = this.getMoveOffset(inputDirection)
                const rightPlayerNextX = currentX + rightOffset.dx
                const rightPlayerNextY = currentY + rightOffset.dy
                console.log('玩家朝右移动', '玩家目标位置', rightPlayerNextX, rightPlayerNextY)

                for (const burst of bursts) {
                    const {x: burstX, y: burstY} = burst
                    const rightWeaponNextX = currentX + rightOffset.dx * 2
                    const rightWeaponNextY = currentY + rightOffset.dy * 2
                    const rightWeaponNextTile = tileInfo[rightWeaponNextX]?.[rightWeaponNextY]
                    if (this.isForwardMove(inputDirection)) {
                        if ((burstX === rightPlayerNextX && burstY === rightPlayerNextY) && (!rightWeaponNextTile || rightWeaponNextTile.turnAble)
                        ) {
                            return false
                        }
                    } else {
                        if (burstX === rightPlayerNextX && burstY === rightPlayerNextY) {
                            return false
                        }
                    }

                }
                if (this.isOutOfBounds(rightPlayerNextX, rightPlayerNextY)) {
                    console.log('玩家朝右移动被阻挡，原因：角色越界')
                    return this.blockMove(inputDirection)
                }
                const rightPlayerNextTile = tileInfo[rightPlayerNextX][rightPlayerNextY]
                if (!rightPlayerNextTile || !rightPlayerNextTile.moveAble) {
                    return this.blockMove(inputDirection)
                }
                if (this.isForwardMove(inputDirection)) {
                    const rightWeaponNextX = currentX + rightOffset.dx * 2
                    const rightWeaponNextY = currentY + rightOffset.dy * 2
                    if (this.isOutOfBounds(rightWeaponNextX, rightWeaponNextY)) {
                        console.log('玩家朝右移动被阻挡，原因：武器越界')
                        return this.blockMove(inputDirection)
                    }
                    const rightWeaponNextTile = tileInfo[rightWeaponNextX][rightWeaponNextY]
                    if (rightWeaponNextTile && !rightWeaponNextTile.turnAble) {
                        return this.blockMove(inputDirection)
                    }
                }
                break
            case CONTROLLER_ENUM.TURN_RIGHT:
                console.log('玩家右转', '玩家当前朝向', direction)
                let rightTurnX: number
                let rightTurnY: number
                if (direction == DIRECTION_ENUM.TOP) {
                    rightTurnX = currentX + 1
                    rightTurnY = currentY - 1
                } else if (direction == DIRECTION_ENUM.BOTTOM) {
                    rightTurnX = currentX - 1
                    rightTurnY = currentY + 1
                } else if (direction == DIRECTION_ENUM.LEFT) {
                    rightTurnX = currentX - 1
                    rightTurnY = currentY - 1
                } else if (direction == DIRECTION_ENUM.RIGHT) {
                    rightTurnX = currentX + 1
                    rightTurnY = currentY + 1
                }
                if ((!tileInfo[currentX][rightTurnY] || tileInfo[currentX][rightTurnY].turnAble) && (!tileInfo[rightTurnX][currentY]
                    || tileInfo[rightTurnX][currentY].turnAble) && (!tileInfo[rightTurnX][rightTurnY]
                    || tileInfo[rightTurnX][rightTurnY].turnAble)) {
                } else {
                    return this.blockTurnRight()
                }
                break

        }
        return false
    }

    willAttack(inputDirection: CONTROLLER_ENUM): boolean | string {
        const enemies = DataManagerInstance.enemies
        console.log('敌人信息', enemies)
        console.log('玩家当前位置信息', this.x, this.y)
        for (const enemy of enemies) {
            const {x: enemyX, y: enemyY, id: enemyId, state: enemyState} = enemy
            if (enemyState === ENTITY_STATE_ENUM.DEAD) continue
            if (inputDirection === CONTROLLER_ENUM.TOP && this.direction === DIRECTION_ENUM.TOP && enemyX === this.x && enemyY === this.y - 2) {
                console.log('玩家朝上攻击敌人')
                return enemyId
            }
            if (inputDirection === CONTROLLER_ENUM.BOTTOM && this.direction === DIRECTION_ENUM.BOTTOM && enemyX === this.x && enemyY === this.y + 2) {
                console.log('玩家朝下攻击敌人')
                return enemyId
            }
            if (inputDirection === CONTROLLER_ENUM.LEFT && this.direction === DIRECTION_ENUM.LEFT && enemyX === this.x - 2 && enemyY === this.y) {
                console.log('玩家朝左攻击敌人')
                return enemyId
            }
            if (inputDirection === CONTROLLER_ENUM.RIGHT && this.direction === DIRECTION_ENUM.RIGHT && enemyX === this.x + 2 && enemyY === this.y) {
                console.log('玩家朝右攻击敌人')
                return enemyId
            }

        }
        return false
    }

    move(inputDirection: CONTROLLER_ENUM) {
        // move() 只负责“真的执行输入后的状态变化”
        // 例如：
        // - 直走时修改 targetX / targetY
        // - 转身时修改 direction，并把动画状态切到 TURN_LEFT
        console.log('玩家当前位置信息', this.x, this.y)
        EventManagerInstance.emit(EVENT_ENUM.RECORD_STEP)
        switch (inputDirection) {
            case CONTROLLER_ENUM.TOP:
                this.targetY = this.targetY - 1
                this.isMoving = true
                this.showSmoke(DIRECTION_ENUM.TOP)
                break
            case CONTROLLER_ENUM.BOTTOM:
                this.targetY = this.targetY + 1
                this.isMoving = true
                this.showSmoke(DIRECTION_ENUM.BOTTOM)
                break
            case CONTROLLER_ENUM.LEFT:
                this.targetX = this.targetX - 1
                this.isMoving = true
                this.showSmoke(DIRECTION_ENUM.LEFT)
                break
            case CONTROLLER_ENUM.RIGHT:
                this.targetX = this.targetX + 1
                this.isMoving = true
                this.showSmoke(DIRECTION_ENUM.RIGHT)
                break
            case CONTROLLER_ENUM.TURN_LEFT:
                // 这里只负责改朝向；
                // 具体播哪一帧方向动画，状态机会根据 direction 参数去决定。
                if (this.direction == DIRECTION_ENUM.TOP) {
                    this.direction = DIRECTION_ENUM.LEFT
                } else if (this.direction == DIRECTION_ENUM.BOTTOM) {
                    this.direction = DIRECTION_ENUM.RIGHT
                } else if (this.direction == DIRECTION_ENUM.LEFT) {
                    this.direction = DIRECTION_ENUM.BOTTOM
                } else if (this.direction == DIRECTION_ENUM.RIGHT) {
                    this.direction = DIRECTION_ENUM.TOP
                }

                // 切到 TURN_LEFT 触发器后，PlayerStateMachine.run() 会选中左转子状态机，
                // 再由子状态机根据当前 direction 选中具体方向的 turn 动画。
                this.state = ENTITY_STATE_ENUM.TURN_LEFT
                EventManagerInstance.emit(EVENT_ENUM.PLAYER_MOVE_END)
                break
            case CONTROLLER_ENUM.TURN_RIGHT:
                if (this.direction == DIRECTION_ENUM.TOP) {
                    this.direction = DIRECTION_ENUM.RIGHT
                } else if (this.direction == DIRECTION_ENUM.BOTTOM) {
                    this.direction = DIRECTION_ENUM.LEFT
                } else if (this.direction == DIRECTION_ENUM.LEFT) {
                    this.direction = DIRECTION_ENUM.TOP
                } else if (this.direction == DIRECTION_ENUM.RIGHT) {
                    this.direction = DIRECTION_ENUM.BOTTOM
                }
                this.state = ENTITY_STATE_ENUM.TURN_RIGHT
                EventManagerInstance.emit(EVENT_ENUM.PLAYER_MOVE_END)
                break
        }

        console.log('玩家移动目标', this.targetX, this.targetY)
    }

    showSmoke(moveDirection: DIRECTION_ENUM) {
        EventManagerInstance.emit(EVENT_ENUM.SHOW_SMOKE, {x: this.x, y: this.y, direction: moveDirection})
    }

    dead(deadType: ENTITY_STATE_ENUM.DEAD | ENTITY_STATE_ENUM.AIRDEAD) {
        this.state = deadType
    }
}
