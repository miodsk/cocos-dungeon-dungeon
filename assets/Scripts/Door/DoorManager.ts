import {_decorator,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {CONTROLLER_ENUM, DIRECTION_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {TILE_HEIGHT, TILE_WIDTH} from "db://assets/Scripts/Tile/TileManager";
import {DoorStateMachine} from "../Door/DoorStateMachine";
import {EntityManager} from "db://assets/Base/EntityManager";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";

const {ccclass, property} = _decorator;

@ccclass('DoorManager')
export class DoorManager extends EntityManager {


    async init({x, y}: { x: number, y: number }) {

        this.fsm = this.addComponent(DoorStateMachine)
        await this.fsm.init()
        await super.init({
            x,
            y,
            direction: DIRECTION_ENUM.TOP,
            state: ENTITY_STATE_ENUM.IDLE,
            type: ENTITY_TYPE_ENUM.DOOR,
            id: `door_${x}_${y}`,
        })
        EventManagerInstance.on(EVENT_ENUM.DOOR_OPEN, this.open, this)

    }

    onDestroy() {
        super.onDestroy()
        EventManagerInstance.off(EVENT_ENUM.DOOR_OPEN, this.open,)
    }

    open() {
        if (DataManagerInstance.enemies.every(enemy => enemy.state === ENTITY_STATE_ENUM.DEAD)) {
            this.state = ENTITY_STATE_ENUM.DEAD
            console.log(`门${this.id}打开了`)
        }
    }

    update(deltaTime: number) {
        super.update(deltaTime)
    }


}


