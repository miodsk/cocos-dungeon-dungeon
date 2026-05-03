import {_decorator, Component, tween, Node} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {EVENT_ENUM} from "db://assets/Enums";

const {ccclass} = _decorator;
const amount = 5;
const frequency = 10;
const duration = 1000;

@ccclass('ShakeManager')
export class ShakeManager extends Component {
    private isShaking: boolean = false;

    onLoad() {
        EventManagerInstance.on(EVENT_ENUM.SCREEN_SHAKE, this.shake, this);
    }

    onDestroy() {
        EventManagerInstance.off(EVENT_ENUM.SCREEN_SHAKE, this.shake);
    }

    shake() {
        if (this.isShaking) return;
        this.isShaking = true;

        const startPos = this.node.position.clone();

        tween(this.node)
            .to(duration / 1000, {}, {
                onUpdate: (target: Node, ratio: number) => {
                    const offsetX = Math.sin(ratio * Math.PI * 2 * frequency) * amount;
                    target.setPosition(startPos.x + offsetX, startPos.y, startPos.z);
                }
            })
            .call(() => {
                this.node.setPosition(startPos); // 震动结束归位
                this.isShaking = false;
            })
            .start();
    }
}