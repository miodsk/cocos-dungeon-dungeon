import {_decorator,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {CONTROLLER_ENUM, DIRECTION_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {WoodenSkeletonStateMachine} from "../WoodenSkeleton/WoodenSkeletonStateMachine";
import {EntityManager} from "db://assets/Base/EntityManager";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";
import {EnemyManager} from "db://assets/Base/EnemyManager";
import {IEntity} from "db://assets/Levels";

const {ccclass, property} = _decorator;

@ccclass('WoodenSkeletonManager')
export class WoodenSkeletonManager extends EnemyManager {


    async init(params: IEntity) {

        this.fsm = this.addComponent(WoodenSkeletonStateMachine)
        await this.fsm.init()
        await super.init(params)
        EventManagerInstance.on(EVENT_ENUM.PLAYER_MOVE_END, this.attack, this)
    }

    onDestroy() {
        super.onDestroy()
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.attack, this)
    }

    dead(id: string) {
        super.dead(id)
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.attack, this)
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


    update(deltaTime: number) {
        super.update(deltaTime)
    }


}

