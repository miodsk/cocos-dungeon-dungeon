import {_decorator, Component, Sprite, UITransform,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {
    CONTROLLER_ENUM,
    DIRECTION_ENUM,
    DIRECTION_ORDER_ENUM,
    ENTITY_STATE_ENUM,
    EVENT_ENUM,
    PARAM_NAME_ENUM,
    ENTITY_TYPE_ENUM

} from "db://assets/Enums";
import type {IEntity} from "db://assets/Levels";
import {TILE_HEIGHT, TILE_WIDTH} from "db://assets/Scripts/Tile/TileManager";
import {StateMachine} from "db://assets/Base/StateMachine";

const {ccclass, property} = _decorator;

@ccclass('EntityManager')
export class EntityManager extends Component {
    id: string

    x: number = 0
    y: number = 0
    isMoving: boolean = false
    fsm: StateMachine | null = null
    private _direction: DIRECTION_ENUM = DIRECTION_ENUM.TOP
    private _state: ENTITY_STATE_ENUM
    private _type: ENTITY_TYPE_ENUM

    get direction() {
        return this._direction
    }

    set direction(newDirection: DIRECTION_ENUM) {
        this._direction = newDirection
        this.fsm.setParams(PARAM_NAME_ENUM.DIRECTION, DIRECTION_ORDER_ENUM[newDirection])
    }

    get state() {
        return this._state
    }

    set state(newState: ENTITY_STATE_ENUM) {
        this._state = newState
        this.fsm.setParams(newState, true)
    }

    get type() {
        return this._type
    }

    set type(newType: ENTITY_TYPE_ENUM) {
        this._type = newType
    }

    async init(params: IEntity) {

        const sprite = this.addComponent(Sprite)
        sprite.sizeMode = Sprite.SizeMode.CUSTOM
        const transform = this.getComponent(UITransform)
        transform.setContentSize(TILE_WIDTH * 4, TILE_HEIGHT * 4)

        this.x = params.x
        this.y = params.y
        this.direction = params.direction
        this.state = params.state
        this.type = params.type
        this.id = params.id


    }

    onDestroy() {
    }

    update(deltaTime: number) {
        this.node.setPosition(this.x * TILE_WIDTH - TILE_WIDTH * 1.5, -this.y * TILE_HEIGHT + TILE_HEIGHT * 1.5)
    }


}


