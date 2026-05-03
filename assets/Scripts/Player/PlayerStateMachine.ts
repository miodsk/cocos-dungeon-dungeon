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
import {TILE_WIDTH, TILE_HEIGHT} from "db://assets/Scripts/Tile/TileManager";
import {ResourceManagerInstance} from 'db://assets/Runtime/ResourceManager';
import {TurnLeftSubStateMachine} from "db://assets/Scripts/Player/TurnLeftSubStateMachine";
import {TurnRightSubStateMachine} from "db://assets/Scripts/Player/TurnRightSubStateMachine";
import {IdleSubStateMachine} from "db://assets/Scripts/Player/IdleSubStateMachine";
import {BlockFrontSubStateMachine} from "db://assets/Scripts/Player/BlockFrontSubStateMachine";
import {BlockLeftSubStateMachine} from "db://assets/Scripts/Player/BlockLeftSubStateMachine";
import {BlockBackSubStateMachine} from "db://assets/Scripts/Player/BlockBackSubStateMachine";
import {BlockRightSubStateMachine} from "db://assets/Scripts/Player/BlockRightSubStateMachine";
import {BlockTurnLeftSubStateMachine} from "db://assets/Scripts/Player/BlockTurnLeftSubStateMachine";
import {BlockTurnRightSubStateMachine} from "db://assets/Scripts/Player/BlockTurnRightSubStateMachine";
import {DeadSubStateMachine} from "db://assets/Scripts/Player/DeadSubStateMachine";
import {AttackSubStateMachine} from "db://assets/Scripts/Player/AttackSubStateMachine";
import {AirDeadSubStateMachine} from "db://assets/Scripts/Player/AirDeadSubStateMachine";

export const getInitParamsNumber = (value: number = 0): IParamsValue => {
    return {
        type: FSM_PARAMS_TYPE_ENUM.NUMBER,
        value
    }
}

const {ccclass, property} = _decorator;

@ccclass('PlayerStateMachine')
export class PlayerStateMachine extends StateMachine {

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
        this.params.set(PARAM_NAME_ENUM.TURN_LEFT, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.TURN_RIGHT, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.BLOCKFRONT, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.BLOCKBACK, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.BLOCKLEFT, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.BLOCKRIGHT, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.BLOCKTURNLEFT, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.BLOCKTURNRIGHT, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.DIRECTION, getInitParamsNumber())
        this.params.set(PARAM_NAME_ENUM.DEAD, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.AIRDEAD, getInitParamsTrigger(false))
        this.params.set(PARAM_NAME_ENUM.ATTACK, getInitParamsTrigger(false))
    }

    initStateMachine() {
        // 顶层状态表：
        // 这里不直接存具体动画 State，而是先存“子状态机”
        // 例如 IDLE -> IdleSubStateMachine
        // 然后子状态机内部再按 DIRECTION 选 top / right / bottom / left
        this.stateMachines.set(PARAM_NAME_ENUM.IDLE, new IdleSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.TURN_LEFT, new TurnLeftSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.TURN_RIGHT, new TurnRightSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.BLOCKFRONT, new BlockFrontSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.BLOCKBACK, new BlockBackSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.BLOCKLEFT, new BlockLeftSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.BLOCKRIGHT, new BlockRightSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.BLOCKTURNLEFT, new BlockTurnLeftSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.BLOCKTURNRIGHT, new BlockTurnRightSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.DEAD, new DeadSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.AIRDEAD, new AirDeadSubStateMachine(this))
        this.stateMachines.set(PARAM_NAME_ENUM.ATTACK, new AttackSubStateMachine(this))

    }

    initAnimationEvent() {
        // 非循环动画（如 turn）播完后，自动切回 IDLE
        // 这样角色不会永远停在 TURN_LEFT 状态里
        this.animationComponent.on(Animation.EventType.FINISHED, () => {
            const name = this.animationComponent.defaultClip.name
            const whiteList = ['turn', 'block', 'attack']
            if (whiteList.some(item => name.includes(item))) {
                this.setParams(PARAM_NAME_ENUM.IDLE, true)
            }
        })
    }

    run() {
        // 顶层 run() 只负责选择“当前属于哪一大类状态”
        // 真正要播放哪个方向的动画，由子状态机继续细分
        switch (this.currentState) {
            case this.stateMachines.get(PARAM_NAME_ENUM.TURN_LEFT):
            case this.stateMachines.get(PARAM_NAME_ENUM.TURN_RIGHT):
            case this.stateMachines.get(PARAM_NAME_ENUM.BLOCKFRONT):
            case this.stateMachines.get(PARAM_NAME_ENUM.BLOCKBACK):
            case this.stateMachines.get(PARAM_NAME_ENUM.BLOCKLEFT):
            case this.stateMachines.get(PARAM_NAME_ENUM.BLOCKRIGHT):
            case this.stateMachines.get(PARAM_NAME_ENUM.BLOCKTURNLEFT):
            case this.stateMachines.get(PARAM_NAME_ENUM.BLOCKTURNRIGHT):
            case this.stateMachines.get(PARAM_NAME_ENUM.DEAD):
            case this.stateMachines.get(PARAM_NAME_ENUM.AIRDEAD):
            case this.stateMachines.get(PARAM_NAME_ENUM.ATTACK):
            case this.stateMachines.get(PARAM_NAME_ENUM.IDLE):
                // TURN_LEFT 优先级高于 IDLE：
                // 有左转触发时先切左转，没有时再回 idle
                if (this.params.get(PARAM_NAME_ENUM.TURN_LEFT).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.TURN_LEFT)
                } else if (this.params.get(PARAM_NAME_ENUM.TURN_RIGHT).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.TURN_RIGHT)
                } else if (this.params.get(PARAM_NAME_ENUM.BLOCKTURNLEFT).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.BLOCKTURNLEFT)
                } else if (this.params.get(PARAM_NAME_ENUM.BLOCKTURNRIGHT).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.BLOCKTURNRIGHT)
                } else if (this.params.get(PARAM_NAME_ENUM.BLOCKFRONT).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.BLOCKFRONT)
                } else if (this.params.get(PARAM_NAME_ENUM.BLOCKBACK).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.BLOCKBACK)
                } else if (this.params.get(PARAM_NAME_ENUM.BLOCKLEFT).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.BLOCKLEFT)
                } else if (this.params.get(PARAM_NAME_ENUM.BLOCKRIGHT).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.BLOCKRIGHT)
                } else if (this.params.get(PARAM_NAME_ENUM.IDLE).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.IDLE)
                } else if (this.params.get(PARAM_NAME_ENUM.DEAD).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.DEAD)
                } else if (this.params.get(PARAM_NAME_ENUM.AIRDEAD).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.AIRDEAD)
                } else if (this.params.get(PARAM_NAME_ENUM.ATTACK).value) {
                    this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.ATTACK)
                }
                break
            default:
                // 第一次启动或未命中任何分支时，默认回到 idle
                this.currentState = this.stateMachines.get(PARAM_NAME_ENUM.IDLE)

        }
        return Promise.resolve()
    }
}

