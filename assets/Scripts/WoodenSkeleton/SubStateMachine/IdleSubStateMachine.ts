import {SubStateMachine} from "../../../Base/SubStateMachine";
import {StateMachine} from "../../../Base/StateMachine";
import {PARAM_NAME_ENUM, DIRECTION_ENUM, DIRECTION_ORDER_ENUM} from "db://assets/Enums";
import State from "../../../Base/State";
import {AnimationClip} from 'cc'

const BASE_URL = 'texture/woodenskeleton/idle'

export class IdleSubStateMachine extends SubStateMachine {
    constructor(fsm: StateMachine) {
        super(fsm)
        this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`, AnimationClip.WrapMode.Loop))
        this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`, AnimationClip.WrapMode.Loop))
        this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`, AnimationClip.WrapMode.Loop))
        this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`, AnimationClip.WrapMode.Loop))
    }

    run() {
        const params = this.fsm.getParams(PARAM_NAME_ENUM.DIRECTION)
        const dirValue = (params?.value ?? 0) as number
        this.currentState = this.stateMachines.get(DIRECTION_ORDER_ENUM[dirValue])
    }

}