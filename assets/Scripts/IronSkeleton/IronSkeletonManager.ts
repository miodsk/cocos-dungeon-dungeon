import {_decorator,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {CONTROLLER_ENUM, DIRECTION_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {TILE_HEIGHT, TILE_WIDTH} from "db://assets/Scripts/Tile/TileManager";
import {IronSkeletonStateMachine} from "../IronSkeleton/IronSkeletonStateMachine";
import {EntityManager} from "db://assets/Base/EntityManager";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";
import {EnemyManager} from "db://assets/Base/EnemyManager";
import {IEntity} from "db://assets/Levels";

const {ccclass, property} = _decorator;

@ccclass('IronSkeletonManager')
export class IronSkeletonManager extends EnemyManager {


    async init(params: IEntity) {

        this.fsm = this.addComponent(IronSkeletonStateMachine)
        await this.fsm.init()
        await super.init(params)

    }

    onDestroy() {
        super.onDestroy()
    }


    update(deltaTime: number) {
        super.update(deltaTime)
    }


}


