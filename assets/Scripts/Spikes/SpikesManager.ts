import {_decorator, Component, Sprite, UITransform,} from 'cc';
import {ENTITY_TYPE_ENUM, PARAM_NAME_ENUM, SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM, EVENT_ENUM} from "db://assets/Enums";
import {TILE_HEIGHT, TILE_WIDTH} from "db://assets/Scripts/Tile/TileManager";
import {StateMachine} from "db://assets/Base/StateMachine";
import {SpikesStateMachine} from "db://assets/Scripts/Spikes/SpikesStateMachine";
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {DataManagerInstance} from "db://assets/Runtime/DataManager";

export interface ISpike {
    x: number
    y: number
    currentCount: number
    type: ENTITY_TYPE_ENUM
    id: string
}

const {ccclass, property} = _decorator;

@ccclass('SpikesManager')
export class SpikesManager extends Component {
    id: string

    x: number = 0
    y: number = 0
    isMoving: boolean = false
    fsm: StateMachine | null = null
    private _currentCount: ISpike['currentCount']
    private _totalCount: number
    private _type: ENTITY_TYPE_ENUM

    get currentCount() {
        return this._currentCount
    }

    set currentCount(newCount: ISpike['currentCount']) {
        this._currentCount = newCount
        this.fsm.setParams(PARAM_NAME_ENUM.SPIKES_CUR_COUNT, newCount)
    }

    get totalCount() {
        return this._totalCount
    }

    set totalCount(newCount: number) {
        this._totalCount = newCount
        this.fsm.setParams(PARAM_NAME_ENUM.SPIKES_TOTAL_COUNT, newCount)
    }


    get type() {
        return this._type
    }

    set type(newType: ENTITY_TYPE_ENUM) {
        this._type = newType
    }

    async init(params: ISpike) {

        const sprite = this.addComponent(Sprite)
        sprite.sizeMode = Sprite.SizeMode.CUSTOM
        const transform = this.getComponent(UITransform)
        transform.setContentSize(TILE_WIDTH * 4, TILE_HEIGHT * 4)

        this.fsm = this.addComponent(SpikesStateMachine)
        await this.fsm.init()

        this.x = params.x
        this.y = params.y
        this.type = params.type
        this.currentCount = params.currentCount
        this.totalCount = SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM[params.type]
        this.id = params.id

        EventManagerInstance.on(EVENT_ENUM.PLAYER_MOVE_END, this.onLoop, this)
    }

    onDestroy() {
        EventManagerInstance.off(EVENT_ENUM.PLAYER_MOVE_END, this.onLoop)
    }

    onLoop() {
        if (this.currentCount >= this.totalCount) {
            this.currentCount = 0
        } else {
            this.currentCount += 1
        }
        this.attack()
    }

    attack() {
        if (!DataManagerInstance.player) return
        const {x: playerX, y: playerY} = DataManagerInstance.player
        const {x: spikeX, y: spikeY} = this
        if (playerX === spikeX && playerY === spikeY && this.currentCount === this.totalCount) {
            EventManagerInstance.emit(EVENT_ENUM.ATTACK_PLAYER, PARAM_NAME_ENUM.AIRDEAD
            )
        }

    }

    update(deltaTime: number) {
        this.node.setPosition(this.x * TILE_WIDTH - TILE_WIDTH * 1.5, -this.y * TILE_HEIGHT + TILE_HEIGHT * 1.5)
    }


}


