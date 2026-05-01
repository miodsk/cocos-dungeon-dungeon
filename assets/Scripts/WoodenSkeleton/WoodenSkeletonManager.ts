import {_decorator,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {CONTROLLER_ENUM, DIRECTION_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {TILE_HEIGHT, TILE_WIDTH} from "db://assets/Scripts/Tile/TileManager";
import {WoodenSkeletonStateMachine} from "../WoodenSkeleton/WoodenSkeletonStateMachine";
import {EntityManager} from "db://assets/Base/EntityManager";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";

const {ccclass, property} = _decorator;

@ccclass('DoorManager')
export class WoodenSkeletonManager extends EntityManager {


    async init({x, y}: { x: number, y: number }) {

        this.fsm = this.addComponent(WoodenSkeletonStateMachine)
        await this.fsm.init()
        await super.init({
            x,
            y,
            direction: DIRECTION_ENUM.TOP,
            state: ENTITY_STATE_ENUM.IDLE,
            type: ENTITY_TYPE_ENUM.ENEMY,
            id: `woodenSkeleton_${x}_${y}`,
        })
        EventManagerInstance.on(EVENT_ENUM.PLAYER_MOVE_END, this.changeDirection, this)
        EventManagerInstance.on(EVENT_ENUM.PLAYER_MOVE_END, this.attack, this)
        EventManagerInstance.on(EVENT_ENUM.PLAYER_BORN, this.changeDirection, this)
        EventManagerInstance.on(EVENT_ENUM.ATTACK_ENEMY, this.dead, this)
        this.changeDirection(true)

    }

    onDestroy() {
        super.onDestroy()
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.changeDirection,)
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.attack,)
        EventManagerInstance.off(EVENT_ENUM.PLAYER_BORN, this.changeDirection,)
        EventManagerInstance.off(EVENT_ENUM.ATTACK_ENEMY, this.dead,)
    }

    changeDirection(isInit: boolean = false) {
        if (!DataManagerInstance.player) return
        if (this.state === ENTITY_STATE_ENUM.DEAD) return
        console.log(`木骷髅${this.id}改变方向`, this.state)
        const {x: playerX, y: playerY} = DataManagerInstance.player
        const disX = Math.abs(this.x - playerX)
        const disY = Math.abs(this.y - playerY)
        if (playerX >= this.x && playerY <= this.y) {
            disY > disX ? this.direction = DIRECTION_ENUM.TOP : this.direction = DIRECTION_ENUM.RIGHT
        } else if (playerX <= this.x && playerY <= this.y) {
            disY > disX ? this.direction = DIRECTION_ENUM.TOP : this.direction = DIRECTION_ENUM.LEFT
        } else if (playerX <= this.x && playerY >= this.y) {
            disY > disX ? this.direction = DIRECTION_ENUM.BOTTOM : this.direction = DIRECTION_ENUM.LEFT
        } else if (playerX >= this.x && playerY >= this.y) {
            disY > disX ? this.direction = DIRECTION_ENUM.BOTTOM : this.direction = DIRECTION_ENUM.RIGHT
        }
        this.state = ENTITY_STATE_ENUM.IDLE
    }

    attack() {
        if (!DataManagerInstance.player) return
        if (this.state === ENTITY_STATE_ENUM.DEAD) return
        const {x: playerX, y: playerY} = DataManagerInstance.player
        if ((this.x === playerX && Math.abs(this.y - playerY) <= 1) || (this.y === playerY && Math.abs(this.x - playerX) <= 1)) {
            this.state = ENTITY_STATE_ENUM.ATTACK
            EventManagerInstance.emit(EVENT_ENUM.ATTACK_PLAYER, ENTITY_STATE_ENUM.DEAD)
        } else {
            this.state = ENTITY_STATE_ENUM.IDLE
        }
    }

    dead(id: string) {
        if (id !== this.id) return
        if (this.state === ENTITY_STATE_ENUM.DEAD) return
        console.log('木骷髅触发死亡事件')
        EventManagerInstance.emit(EVENT_ENUM.DOOR_OPEN)
        this.state = ENTITY_STATE_ENUM.DEAD
    }

    update(deltaTime: number) {
        super.update(deltaTime)
    }


}


