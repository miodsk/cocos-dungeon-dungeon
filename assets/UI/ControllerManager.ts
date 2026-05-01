import {_decorator, Component, Node, Event,} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {EVENT_ENUM, CONTROLLER_ENUM} from "db://assets/Enums";

const {ccclass, property} = _decorator;

@ccclass('ControllerManager')
export class ControllerManager extends Component {
    handleNext() {
        EventManagerInstance.emit(EVENT_ENUM.NEXT_LEVEL)
    }

    handleCtrl(event: Event, type: string) {
        console.log('触发事件,参数为', type)
        EventManagerInstance.emit(EVENT_ENUM.PLAYER_CTRL, type)
    }
}


