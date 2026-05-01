import {
    _decorator,
    Component,
    Node,
    Sprite,
    Animation,
    SpriteFrame,
    Vec3,
    UITransform,
    animation,
    AnimationClip,
} from 'cc';
import {StateMachine} from "db://assets/Base/StateMachine";
import {EVENT_ENUM, CONTROLLER_ENUM, FSM_PARAMS_TYPE_ENUM, PARAM_NAME_ENUM} from "db://assets/Enums";

import State from '../Base/State'

type ParamsValueType = boolean | number

export interface IParamsValue {
    type: FSM_PARAMS_TYPE_ENUM,
    value: ParamsValueType
}

const {ccclass, property} = _decorator;

export abstract class SubStateMachine {
    // 子状态机：
    // 顶层状态机先决定“现在是 IDLE / TURN_LEFT / BLOCKFRONT 这一大类状态”
    // 然后子状态机再根据 DIRECTION 选出真正要播放的方向动画 State
    private _currentState: State | null = null

    // 子状态表里只存最末端的 State（例如 idle/top、idle/left）
    stateMachines: Map<string, State> = new Map()

    constructor(public fsm: StateMachine) {
        // fsm 是顶层状态机引用，子状态机需要靠它读取 params（如 DIRECTION）
    }

    get currentState() {
        return this._currentState
    }

    set currentState(newState: State) {
        // 子状态机一旦选出具体 State，就立刻播放这个 State 的动画
        this._currentState = newState
        this._currentState.run()
    }


    // 子状态机必须实现 run()：通常是读取 DIRECTION，然后挑一个具体 State
    abstract run(): void


}


