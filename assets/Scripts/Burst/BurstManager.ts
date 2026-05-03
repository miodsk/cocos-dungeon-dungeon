import {_decorator, UITransform} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {ENTITY_STATE_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {BurstStateMachine} from "../Burst/BurstStateMachine";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";
import {EntityManager} from "db://assets/Base/EntityManager";
import {IEntity} from "db://assets/Levels";
import {TILE_HEIGHT, TILE_WIDTH} from "db://assets/Scripts/Tile/TileManager";

const {ccclass, property} = _decorator;

@ccclass('BurstManager')
export class BurstManager extends EntityManager {


    async init(params: IEntity) {

        this.fsm = this.addComponent(BurstStateMachine)
        await this.fsm.init()
        await super.init(params)
        const transform = this.getComponent(UITransform)
        transform.setContentSize(TILE_WIDTH, TILE_HEIGHT)
        this.node.setPosition(this.x * TILE_WIDTH, -this.y * TILE_HEIGHT)
        EventManagerInstance.on(EVENT_ENUM.PLAYER_MOVE_END, this.burst, this)

    }

    onDestroy() {
        super.onDestroy()
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.burst,)
    }

    dead(id: string) {
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.burst,)
    }

    burst() {
        if (this.state === ENTITY_STATE_ENUM.DEAD || !DataManagerInstance.player) return
        const {x: playerX, y: playerY} = DataManagerInstance.player
        if (this.x === playerX && this.y === playerY && this.state === ENTITY_STATE_ENUM.IDLE) {
            this.state = ENTITY_STATE_ENUM.ATTACK
        } else if (this.state === ENTITY_STATE_ENUM.ATTACK) {
            this.state = ENTITY_STATE_ENUM.DEAD
            if (playerX === this.x && playerY === this.y) {
                EventManagerInstance.emit(EVENT_ENUM.ATTACK_PLAYER, ENTITY_STATE_ENUM.AIRDEAD)
            }
        }
    }


    update(deltaTime: number) {
    }


}


