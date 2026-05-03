import {_decorator,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {CONTROLLER_ENUM, DIRECTION_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {TILE_HEIGHT, TILE_WIDTH} from "db://assets/Scripts/Tile/TileManager";
import {EntityManager} from "db://assets/Base/EntityManager";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";
import type {IEntity} from "db://assets/Levels";

const {ccclass, property} = _decorator;

@ccclass('EnemyManager')
export class EnemyManager extends EntityManager {


    async init(params: IEntity) {
        await super.init({
            x: params.x,
            y: params.y,
            direction: params.direction,
            state: params.state,
            type: params.type,
            id: params.id,
        })
        EventManagerInstance.on(EVENT_ENUM.PLAYER_MOVE_END, this.changeDirection, this)
        EventManagerInstance.on(EVENT_ENUM.PLAYER_BORN, this.changeDirection, this)
        EventManagerInstance.on(EVENT_ENUM.ATTACK_ENEMY, this.dead, this)
        this.changeDirection(true)

    }

    onDestroy() {
        super.onDestroy()
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.changeDirection,)
        EventManagerInstance.off(EVENT_ENUM.PLAYER_BORN, this.changeDirection,)
        EventManagerInstance.off(EVENT_ENUM.ATTACK_ENEMY, this.dead,)
    }

    changeDirection(isInit: boolean = false) {
        if (!DataManagerInstance.player) return
        if (this.state === ENTITY_STATE_ENUM.DEAD) return
        console.log(`${this.id}改变方向`, this.state)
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

    dead(id: string) {
        if (id !== this.id) return
        if (this.state === ENTITY_STATE_ENUM.DEAD) return
        console.log(`${this.id}死了`)
        this.state = ENTITY_STATE_ENUM.DEAD
        EventManagerInstance.emit(EVENT_ENUM.DOOR_OPEN)
    }

    update(deltaTime: number) {
        super.update(deltaTime)
    }


}


