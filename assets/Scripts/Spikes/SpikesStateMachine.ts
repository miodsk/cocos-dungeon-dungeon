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
    LabelComponent,
    Label,
    UITransformComponent,

} from 'cc';
import {StateMachine, getInitParamsTrigger, IParamsValue} from "db://assets/Base/StateMachine";
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {SpikesManager} from "db://assets/Scripts/Spikes/SpikesManager";
import {
    EVENT_ENUM,
    CONTROLLER_ENUM,
    FSM_PARAMS_TYPE_ENUM,
    PARAM_NAME_ENUM,
    ENTITY_STATE_ENUM,
    ENTITY_TYPE_ENUM, SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM
} from "db://assets/Enums";
import {SpikeOneSubStateMachine} from "db://assets/Scripts/Spikes/SpikeOneSubStateMachine";
import {SpikeTwoSubStateMachine} from "db://assets/Scripts/Spikes/SpikeTwoSubStateMachine";
import {SpikeThreeSubStateMachine} from "db://assets/Scripts/Spikes/SpikeThreeSubStateMachine";
import {SpikeFourSubStateMachine} from "db://assets/Scripts/Spikes/SpikeFourSubStateMachine";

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

@ccclass('SpikesStateMachine')
export class SpikesStateMachine extends StateMachine {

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
        const manager = this.node.getComponent(SpikesManager)
// 如果确保它一定存在，可直接取值；更安全的写法加个判断
        const totalCount = manager?.totalCount ?? 0
        this.params.set(PARAM_NAME_ENUM.SPIKES_TOTAL_COUNT, getInitParamsNumber(totalCount))
        this.params.set(PARAM_NAME_ENUM.SPIKES_CUR_COUNT, getInitParamsNumber(0))
    }

    initStateMachine() {

        this.stateMachines.set(ENTITY_TYPE_ENUM.SPIKE_ONE, new SpikeOneSubStateMachine(this))
        this.stateMachines.set(ENTITY_TYPE_ENUM.SPIKE_TWO, new SpikeTwoSubStateMachine(this))
        this.stateMachines.set(ENTITY_TYPE_ENUM.SPIKE_THREE, new SpikeThreeSubStateMachine(this))
        this.stateMachines.set(ENTITY_TYPE_ENUM.SPIKE_FOUR, new SpikeFourSubStateMachine(this))
    }

    initAnimationEvent() {

        // this.animationComponent.on(Animation.EventType.FINISHED, () => {
        //     const name = this.animationComponent.defaultClip.name
        //     const whiteList = ['attack']
        //     if (whiteList.some(item => name.includes(item))) {
        //         this.setParams(PARAM_NAME_ENUM.IDLE, true)
        //     }
        // })
    }

    run() {
        const totalCount = this.getParams(PARAM_NAME_ENUM.SPIKES_TOTAL_COUNT)?.value as number

        switch (this.currentState) {
            case this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_ONE):
            case this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_THREE):
            case this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_TWO):
            case this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_FOUR):
                if (totalCount === SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM.SPIKE_ONE) {
                    this.currentState = this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_ONE)
                } else if (totalCount === SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM.SPIKE_TWO) {
                    this.currentState = this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_TWO)
                } else if (totalCount === SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM.SPIKE_THREE) {
                    this.currentState = this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_THREE)
                } else if (totalCount === SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM.SPIKE_FOUR) {
                    this.currentState = this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_FOUR)
                }


                break
            default:
                this.currentState = this.stateMachines.get(ENTITY_TYPE_ENUM.SPIKE_ONE)
        }
        return Promise.resolve()
    }
}

