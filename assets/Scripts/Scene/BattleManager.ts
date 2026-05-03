import {_decorator, Component, Node} from 'cc';
import {TileMapManager} from "db://assets/Scripts/Tile/TileMapManager";
import {PlayerManager} from "db://assets/Scripts/Player/PlayerManager";
import {createUINode} from "db://assets/Utils";
import {ITile, ILevel, IEntity} from 'db://assets/Levels';
import {DataManagerInstance, IRecord} from 'db://assets/Runtime/DataManager';
import {TILE_WIDTH, TILE_HEIGHT} from "db://assets/Scripts/Tile/TileManager";
import {WoodenSkeletonManager} from "db://assets/Scripts/WoodenSkeleton/WoodenSkeletonManager";
import {DoorManager} from "db://assets/Scripts/Door/DoorManager";
import {IronSkeletonManager} from "db://assets/Scripts/IronSkeleton/IronSkeletonManager";
import {BurstManager} from "db://assets/Scripts/Burst/BurstManager";
import {ISpike, SpikesManager} from "db://assets/Scripts/Spikes/SpikesManager";
import {SmokeManager} from "db://assets/Scripts/Smoke/SomkeManager";
import {FadeManagerInstance} from "db://assets/Runtime/FadeManager";
import {ShakeManager} from "db://assets/UI/ShakeManager";

const {ccclass, property} = _decorator;
import levels from 'db://assets/Levels/index';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {
    DIRECTION_ENUM,
    ENTITY_STATE_ENUM,
    ENTITY_TYPE_ENUM,
    EVENT_ENUM,
    SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM
} from "db://assets/Enums";
import {EnemyManager} from "db://assets/Base/EnemyManager";

@ccclass('BattleManager')
export class BattleManager extends Component {
    levelInfo: ILevel | null = null
    stageNode: Node | null = null
    playerNode: Node | null = null
    doorNode: Node | null = null
    smokeLayerNode: Node | null = null

    onLoad() {
        EventManagerInstance.on(EVENT_ENUM.PREV_LEVEL, this.prevLevel, this)
        EventManagerInstance.on(EVENT_ENUM.NEXT_LEVEL, this.nextLevel, this)
        EventManagerInstance.on(EVENT_ENUM.RESET_LEVEL, this.resetLevel, this)
        EventManagerInstance.on(EVENT_ENUM.PLAYER_MOVE_END, this.isCanNextLevel, this)
        EventManagerInstance.on(EVENT_ENUM.SHOW_SMOKE, this.generateSmoke, this)
        EventManagerInstance.on(EVENT_ENUM.RECORD_STEP, this.record, this)
        EventManagerInstance.on(EVENT_ENUM.REVOKE_STEP, this.revoke, this)
    }

    onDestroy() {
        EventManagerInstance.off(EVENT_ENUM.PREV_LEVEL, this.prevLevel,)
        EventManagerInstance.off(EVENT_ENUM.NEXT_LEVEL, this.nextLevel,)
        EventManagerInstance.off(EVENT_ENUM.RESET_LEVEL, this.resetLevel,)
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.isCanNextLevel,)
        EventManagerInstance.off(EVENT_ENUM.SHOW_SMOKE, this.generateSmoke,)
        EventManagerInstance.off(EVENT_ENUM.RECORD_STEP, this.record,)
        EventManagerInstance.off(EVENT_ENUM.REVOKE_STEP, this.revoke,)
    }

    start() {
        this.initLevel()
    }

    private async initLevel() {
        const level = levels[`level${DataManagerInstance.levelIndex}`]
        if (level) {
            await FadeManagerInstance.fadeIn()
            this.clearCurrentLevel()
            this.levelInfo = level
            DataManagerInstance.mapInfo = level.mapInfo
            DataManagerInstance.mapRowCount = level.mapInfo[0].length
            DataManagerInstance.mapColCount = level.mapInfo.length
            this.levelInfo = level
            await Promise.all([
                this._generateTileMap(),
                this._generateDoor(),
                this._generateEnemy(),
                this._generateBurst(),
                this._generateSpike(),
                this._generatePlayer(),
            ])
            await FadeManagerInstance.fadeOut()
        }

    }

    update(deltaTime: number) {

    }

    nextLevel() {
        DataManagerInstance.levelIndex++
        if (DataManagerInstance.levelIndex > Object.keys(levels).length) {
            DataManagerInstance.levelIndex = 1
        }
        this.initLevel()
    }

    prevLevel() {
        DataManagerInstance.levelIndex--
        if (DataManagerInstance.levelIndex < 1) {
            DataManagerInstance.levelIndex = Object.keys(levels).length
        }
        this.initLevel()
    }

    resetLevel() {
        this.initLevel()
    }

    clearCurrentLevel() {
        if (this.stageNode) {
            this.stageNode.destroyAllChildren()
            DataManagerInstance.reset()
        }
    }

    private async _generateTileMap() {
        const stage = createUINode('stage')
        this.stageNode = stage
        stage.setParent(this.node)
        const stageManager = stage.addComponent(ShakeManager)

        const tileMap = new Node()
        tileMap.setParent(stage)
        const tileMapManager = tileMap.addComponent(TileMapManager)
        await tileMapManager.init()
        this.adaptPos()
    }

    private async _generatePlayer() {
        const playerNode = createUINode('player')

        this.playerNode = playerNode
        playerNode.setParent(this.stageNode!)
        const playerManager = playerNode.addComponent(PlayerManager)
        const playerInfo = this.levelInfo.player
        await playerManager.init(playerInfo)
        EventManagerInstance.emit(EVENT_ENUM.PLAYER_BORN)
    }

    private async _generateDoor() {
        const doorNode = createUINode('door')
        this.doorNode = doorNode
        doorNode.setParent(this.stageNode!)
        const doorManager = doorNode.addComponent(DoorManager)
        const doorInfo = this.levelInfo.door
        DataManagerInstance.door = doorManager
        await doorManager.init(doorInfo)
    }

    private async _generateEnemy() {
        const woodenSkeletonInfo = this.levelInfo.enemies.filter(enemy => enemy.type === ENTITY_TYPE_ENUM.SKELETON_WOODEN)
        await Promise.all(woodenSkeletonInfo.map(params => {
            const woodenSkeletonNode = createUINode(params.id)
            const woodenSkeletonManager = woodenSkeletonNode.addComponent(WoodenSkeletonManager)
            woodenSkeletonNode.setParent(this.stageNode!)
            DataManagerInstance.enemies.push(woodenSkeletonManager)
            return woodenSkeletonManager.init(params)
        }))
        const ironSkeletonInfo = this.levelInfo.enemies.filter(enemy => enemy.type === ENTITY_TYPE_ENUM.SKELETON_IRON)
        await Promise.all(ironSkeletonInfo.map(params => {
            const ironSkeletonNode = createUINode(params.id)
            const ironSkeletonManager = ironSkeletonNode.addComponent(IronSkeletonManager)
            ironSkeletonNode.setParent(this.stageNode!)
            DataManagerInstance.enemies.push(ironSkeletonManager)
            return ironSkeletonManager.init(params)
        }))
    }


    private async _generateBurst() {
        const burstInfo = this.levelInfo.bursts
        await Promise.all(burstInfo.map(params => {
            const burstNode = createUINode(params.id)
            const burstManager = burstNode.addComponent(BurstManager)
            burstNode.setParent(this.stageNode!)
            DataManagerInstance.bursts.push(burstManager)
            return burstManager.init(params)
        }))
    }

    private async _generateSpike() {
        const spikeInfo = this.levelInfo.spikes

        await Promise.all(spikeInfo.map(params => {
            const spikesNode = createUINode(params.id)
            const spikesManager = spikesNode.addComponent(SpikesManager)
            spikesNode.setParent(this.stageNode!)
            DataManagerInstance.spikes.push(spikesManager)
            return spikesManager.init(params)
        }))
    }

    isCanNextLevel() {
        if (!DataManagerInstance.player || !DataManagerInstance.door) return
        const {x: playerX, y: playerY} = DataManagerInstance.player
        const {x: doorX, y: doorY} = DataManagerInstance.door
        const isInDoor = playerX === doorX && playerY === doorY
        const isAllEnemyDead = DataManagerInstance.enemies.every(enemy => enemy.state === ENTITY_STATE_ENUM.DEAD)
        if (isInDoor && isAllEnemyDead) {
            console.log('进入下一关')
            EventManagerInstance.emit(EVENT_ENUM.NEXT_LEVEL)
        }
    }

    generateSmokeLayer() {
        this.smokeLayerNode = createUINode('smokeLayer')
        this.smokeLayerNode.setParent(this.stageNode!)
    }

    async generateSmoke({x, y, direction}: { x: number, y: number, direction: DIRECTION_ENUM }) {
        const smokeNode = createUINode(`smoke_${x}_${y}`)
        const smokeManager = smokeNode.addComponent(SmokeManager)
        smokeNode.setParent(this.smokeLayerNode!)
        await smokeManager.init({
            x,
            y,
            direction,
            type: ENTITY_TYPE_ENUM.SMOKE,
            id: `smoke_${x}_${y}`,
            state: ENTITY_STATE_ENUM.IDLE,
        })
        DataManagerInstance.smokes.push(smokeManager)
    }

    adaptPos() {
        const disX = Math.floor(DataManagerInstance.mapColCount / 2) * TILE_WIDTH
        const disY = Math.floor(DataManagerInstance.mapRowCount / 2) * TILE_HEIGHT + 80
        this.stageNode.setPosition(-disX, disY)
    }

    record() {
        const item: IRecord = {
            player: {
                x: DataManagerInstance.player.x,
                y: DataManagerInstance.player.y,
                targetX: DataManagerInstance.player.targetX,
                targetY: DataManagerInstance.player.targetY,
                isMoving: DataManagerInstance.player.isMoving,
                direction: DataManagerInstance.player.direction,
                state: DataManagerInstance.player.state,
                type: DataManagerInstance.player.type,
                id: DataManagerInstance.player.id,
            },
            enemies: DataManagerInstance.enemies.map(enemy => ({
                x: enemy.x,
                y: enemy.y,
                direction: enemy.direction,
                state: enemy.state,
                type: enemy.type,
                id: enemy.id,
            })),
            bursts: DataManagerInstance.bursts.map(burst => ({
                x: burst.x,
                y: burst.y,
                direction: burst.direction,
                state: burst.state,
                type: burst.type,
                id: burst.id,
            })),
            spikes: DataManagerInstance.spikes.map(spike => ({
                x: spike.x,
                y: spike.y,
                currentCount: spike.currentCount,
                totalCount: spike.totalCount,
                type: spike.type,
                id: spike.id,
            })),
            door: {
                x: DataManagerInstance.door.x,
                y: DataManagerInstance.door.y,
                direction: DataManagerInstance.door.direction,
                state: DataManagerInstance.door.state,
                type: DataManagerInstance.door.type,
                id: DataManagerInstance.door.id,
            }
        }
        DataManagerInstance.records.push(item)
    }

    revoke() {
        const item = DataManagerInstance.records.pop()
        if (!item) return

        DataManagerInstance.smokes.forEach(smoke => {
            if (smoke?.node?.isValid) {
                smoke.fsm?.animationComponent?.stop()
                if (smoke.fsm?.animationComponent) {
                    smoke.fsm.animationComponent.enabled = false
                }
                smoke.fsm?.unscheduleAllCallbacks()
                smoke.node.destroy()
            }
        })
        DataManagerInstance.smokes = []

        DataManagerInstance.player.x = item.player.x
        DataManagerInstance.player.y = item.player.y
        DataManagerInstance.player.targetX = item.player.targetX
        DataManagerInstance.player.targetY = item.player.targetY
        DataManagerInstance.player.isMoving = item.player.isMoving
        DataManagerInstance.player.type = item.player.type
        DataManagerInstance.player.id = item.player.id
        DataManagerInstance.player.direction = item.player.direction
        DataManagerInstance.player.state = item.player.state

        item.enemies.forEach(enemy => {
            const currentEnemy = DataManagerInstance.enemies.find(e => e.id === enemy.id)
            if (currentEnemy) {
                currentEnemy.x = enemy.x
                currentEnemy.y = enemy.y
                currentEnemy.type = enemy.type
                currentEnemy.id = enemy.id
                currentEnemy.direction = enemy.direction
                currentEnemy.state = enemy.state

                if (currentEnemy instanceof WoodenSkeletonManager) {
                    EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, currentEnemy.attack, currentEnemy)
                    if (enemy.state !== ENTITY_STATE_ENUM.DEAD) {
                        EventManagerInstance.on(EVENT_ENUM.PLAYER_MOVE_END, currentEnemy.attack, currentEnemy)
                    }
                }
            }
        })

        item.bursts.forEach(burst => {
            const currentBurst = DataManagerInstance.bursts.find(b => b.id === burst.id)
            if (currentBurst) {
                currentBurst.x = burst.x
                currentBurst.y = burst.y
                currentBurst.type = burst.type
                currentBurst.id = burst.id
                currentBurst.direction = burst.direction
                currentBurst.state = burst.state
            }
        })

        item.spikes.forEach(spike => {
            const currentSpike = DataManagerInstance.spikes.find(s => s.id === spike.id)
            if (currentSpike) {
                currentSpike.x = spike.x
                currentSpike.y = spike.y
                currentSpike.type = spike.type
                currentSpike.id = spike.id
                currentSpike.totalCount = spike.totalCount
                currentSpike.currentCount = spike.currentCount
            }
        })

        DataManagerInstance.door.x = item.door.x
        DataManagerInstance.door.y = item.door.y
        DataManagerInstance.door.type = item.door.type
        DataManagerInstance.door.id = item.door.id
        DataManagerInstance.door.direction = item.door.direction
        DataManagerInstance.door.state = item.door.state

    }


}


