import {SubStateMachine} from "../../Base/SubStateMachine";
import {StateMachine} from "../../Base/StateMachine";
import {
    PARAM_NAME_ENUM,
    SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM,
    SPIKE_COUNT_MAP_NUMBER_ENUM,
    DIRECTION_ENUM,
    DIRECTION_ORDER_ENUM,
    SPIKE_COUNT_ENUM
} from "db://assets/Enums";
import State from "../../Base/State";
import {AnimationClip} from 'cc'

const BASE_URL = 'texture/spikes/spikesfour'

export class SpikeFourSubStateMachine extends SubStateMachine {
    constructor(fsm: StateMachine) {
        super(fsm)
        this.stateMachines.set(SPIKE_COUNT_ENUM.ZERO, new State(fsm, `${BASE_URL}/zero`))
        this.stateMachines.set(SPIKE_COUNT_ENUM.ONE, new State(fsm, `${BASE_URL}/one`))
        this.stateMachines.set(SPIKE_COUNT_ENUM.TWO, new State(fsm, `${BASE_URL}/two`))
        this.stateMachines.set(SPIKE_COUNT_ENUM.THREE, new State(fsm, `${BASE_URL}/three`))
        this.stateMachines.set(SPIKE_COUNT_ENUM.FOUR, new State(fsm, `${BASE_URL}/four`))
        this.stateMachines.set(SPIKE_COUNT_ENUM.FIVE, new State(fsm, `${BASE_URL}/five`))

    }

    run() {
        const value = this.fsm.getParams(PARAM_NAME_ENUM.SPIKES_CUR_COUNT).value as number
        this.currentState = this.stateMachines.get(SPIKE_COUNT_MAP_NUMBER_ENUM[value])
    }

}