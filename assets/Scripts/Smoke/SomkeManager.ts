import {_decorator,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {CONTROLLER_ENUM, DIRECTION_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {TILE_HEIGHT, TILE_WIDTH} from "db://assets/Scripts/Tile/TileManager";
import {EntityManager} from "db://assets/Base/EntityManager";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";
import type {IEntity} from "db://assets/Levels";
import {SmokeStateMachine} from "./SmokeStateMachine";

const {ccclass, property} = _decorator;

@ccclass('SmokeManager')
export class SmokeManager extends EntityManager {


    async init(params: IEntity) {

        this.fsm = this.addComponent(SmokeStateMachine)
        await this.fsm.init()
        await super.init({
            x: params.x,
            y: params.y,
            direction: params.direction,
            state: params.state,
            type: params.type,
            id: params.id,
        })

    }

    onDestroy() {
        super.onDestroy()
    }

    update(deltaTime: number) {
        super.update(deltaTime)
    }


}


