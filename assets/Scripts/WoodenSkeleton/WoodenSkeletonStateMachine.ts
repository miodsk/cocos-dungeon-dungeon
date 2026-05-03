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
import {StateMachine, getInitParamsTrigger, IParamsValue} from "db://assets/Base/StateMachine";
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {EVENT_ENUM, CONTROLLER_ENUM, FSM_PARAMS_TYPE_ENUM, PARAM_NAME_ENUM} from "db://assets/Enums";
import {AttackSubStateMachine} from "db://assets/Scripts/WoodenSkeleton/SubStateMachine/AttackSubStateMachine";
import {IdleSubStateMachine} from "db://assets/Scripts/WoodenSkeleton/SubStateMachine/IdleSubStateMachine";
import {DeadSubStateMachine} from "./SubStateMachine/DeadSubStateMachine";

export const getInitParamsNumber = (value: number = 0): IParamsValue => {
    return {
        type: FSM_PARAMS_TYPE_ENUM.NUMBER,
        value
    }
}
export const getInitParamsBoolean = (value: boolean = false): IParamsValue => {
    return {
        type: FSM_PARAMS_TYPE_ENUM.BOOLEAN,
        value
    }
}

const {ccclass, property} = _decorator;

@ccclass('WoodenSkeletonStateMachine')
export class WoodenSkeletonStateMachine extends StateMachine {

    async init() {
        // 玩家状态机初始化顺序：
        // 1. 先挂 Animation 组件（后续所有 State 都要往它上面播动画）
        // 2. 初始化参数表
        // 3. 初始化状态表
        // 4. 注册动画结束事件
        // 5. 等待所有 State 把动画资源加载完
        this.animationComponent = this.addComponent(Animation)
        this.initParams()
        this.initStateMachine()
        this.initAnimationEvent()
        await Promise.all(this.waitingList)
    }

    initParams() {
        // 这些参数决定状态机如何切换：
        // IDLE / TURN_LEFT / BLOCKFONT 是触发器
        // DIRECTION 是持续型参数，用来决定具体播放哪个方向的动画
        this.params.set(PARAM_NAME_ENUM.IDLE, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.ATTACK, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.DIRECTION, getInitParamsNumber())
        this.params.set(PARAM_NAME_ENUM.DEAD, getInitParamsBoolean())
    }

    initStateMachine() {
        // 顶层状态表：
        // 这里不直接存具体动画 State，而是先存“子状态机”
        // 例如 IDLE -> IdleSubStateMachine
        // 然后子状态机内部再按 DIRECTION 选 top / right / bottom / left
        this.stateMachines.set(PARAM_NAME_ENUM.IDLE, new IdleSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.ATTACK, new AttackSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.DEAD, new DeadSubStateMachine(this))

    }

    initAnimationEvent() {

        this.animationComponent.on(Animation.EventType.FINISHED, () => {
            const name = this.animationComponent.defaultClip.name
            const whiteList = ['attack']
            if (whiteList.some(item => name.includes(item))) {
                this.setParams(PARAM_NAME_ENUM.IDLE, true)
            }
        })
    }

    run() {
        switch (this.currentState) {
            case this.stateMachines.get(PARAM_NAME_ENUM.ATTACK):
            case this.stateMachines.get(PARAM_NAME_ENUM.DEAD):
            case this.stateMachines.get(PARAM_NAME_ENUM.IDLE):
                if (this.params.get(PARAM_NAME_ENUM.ATTACK).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.ATTACK)
                } else if (this.params.get(PARAM_NAME_ENUM.DEAD).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.DEAD)
                } else if (this.params.get(PARAM_NAME_ENUM.IDLE).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.IDLE)
                }
                break
            default:
                this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.IDLE)
        }
        return Promise.resolve()
    }
}

