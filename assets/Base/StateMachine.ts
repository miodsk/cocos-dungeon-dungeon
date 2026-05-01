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
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {EVENT_ENUM, CONTROLLER_ENUM, FSM_PARAMS_TYPE_ENUM, PARAM_NAME_ENUM} from "db://assets/Enums";
import {TILE_WIDTH, TILE_HEIGHT} from "db://assets/Scripts/Tile/TileManager";
import {ResourceManagerInstance} from 'db://assets/Runtime/ResourceManager';
import State from '../Base/State'
import {SubStateMachine} from "db://assets/Base/SubStateMachine";

type ParamsValueType = boolean | number

export interface IParamsValue {
    type: FSM_PARAMS_TYPE_ENUM,
    value: ParamsValueType
}

export const getInitParamsTrigger = (value: boolean): IParamsValue => {
    return {
        type: FSM_PARAMS_TYPE_ENUM.TRIGGER,
        value
    }
}
const {ccclass, property} = _decorator;

@ccclass('StateMachine')
export abstract class StateMachine extends Component {
    // 顶层状态机：
    // 1. 持有参数 params（例如 IDLE / TURN_LEFT / DIRECTION）
    // 2. 持有状态表 stateMachines
    // 3. 持有当前正在运行的状态 currentState
    // 4. 当参数变化时，统一触发 run() 做状态切换
    private _currentState: State | SubStateMachine | null = null

    // 所有具体 State 最终都会把动画播放到这个 Animation 组件上
    animationComponent: Animation | null = null

    // params 是状态机的“输入信号”
    // TRIGGER：一次性触发（如 TURN_LEFT）
    // NUMBER：持续型参数（如 DIRECTION）
    params: Map<string, IParamsValue> = new Map()

    // 顶层状态表：这里存的既可能是普通 State，也可能是子状态机 SubStateMachine
    stateMachines: Map<string, State | SubStateMachine> = new Map()

    // waitingList 用来等待所有 State 异步加载自己的动画资源
    waitingList: Array<Promise<SpriteFrame[]>> = []

    get currentState() {
        return this._currentState
    }

    set currentState(newState: State | SubStateMachine) {
        // 一旦切换 currentState，就立即执行新状态的 run()
        // 如果 newState 是 SubStateMachine，它会继续往下选具体方向的 State
        // 如果 newState 是 State，它就会直接播放动画
        this._currentState = newState
        this._currentState.run()
    }


    getParams(paramsName: string) {
        // 读取状态参数，供子状态机 / 具体逻辑判断使用
        if (this.params.has(paramsName)) {
            return this.params.get(paramsName)

        }

    }

    setParams(paramsName: string, value: ParamsValueType) {
        // 写入一个参数后，立刻运行一次状态机
        // 这就是“输入 -> 参数变化 -> 状态切换”的核心入口
        if (this.params.has(paramsName)) {
            const params = this.params.get(paramsName)
            params.value = value
            this.run()

            // 所有 trigger 型参数只生效一帧/一次切换，run() 之后统一清空
            this._resetTrigger()
        }

    }

    _resetTrigger() {
        // 把所有一次性 trigger 恢复为 false，避免状态卡死在某个触发器上
        for (const [_, value] of this.params) {
            if (value.type === FSM_PARAMS_TYPE_ENUM.TRIGGER) {
                value.value = false
            }
        }
    }

    // 顶层状态机必须实现 run()：根据 params 决定当前该切到哪个状态/子状态机
    abstract run(): Promise<void>

    // 顶层状态机必须实现 init()：初始化参数、状态表、动画事件、资源加载等
    abstract init(): void

}


