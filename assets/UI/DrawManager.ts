import {_decorator, Component, Graphics, Color, view, tween, BlockInputEvents, UITransform} from 'cc';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {EVENT_ENUM, CONTROLLER_ENUM} from "db://assets/Enums";

const {ccclass, property} = _decorator;
const SCREEN_WIDTH = view.getVisibleSize().width;
const SCREEN_HEIGHT = view.getVisibleSize().height;
export const DEFAULT_DURATION = 2; // 默认淡入淡出持续时间，单位秒
enum FADE_STATE_ENUM {
    IDLE = 'IDLE',
    FADE_IN = 'FADE_IN',
    FADE_OUT = 'FADE_OUT',
}

@ccclass('DrawManager')
export class DrawManager extends Component {
    private ctx: Graphics = null!;
    private state: FADE_STATE_ENUM = FADE_STATE_ENUM.IDLE;
    private _alpha: number = 1; // 当前透明度，1=不透明，0=全透明
    private fadeResolve: (value: PromiseLike<void>) => void
    private block: BlockInputEvents

    init() {
        this.block = this.addComponent(BlockInputEvents);
        this.ctx = this.addComponent(Graphics);
        this.setAlpha(this._alpha);
        const transform = this.node.getComponent(UITransform)
        transform.setContentSize(view.getVisibleSize())
        transform.setAnchorPoint(0.5, 0.5)
    }

    // 通过 getter/setter 让 Tween 修改 _alpha 时自动重绘
    get alpha() {
        return this._alpha;
    }

    set alpha(value: number) {
        this._alpha = value;
        this.setAlpha(value);
    }

    setAlpha(percent: number) {
        this.ctx.clear();
        this.ctx.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
        this.ctx.fillColor = new Color(0, 0, 0, 255 * percent);
        this.ctx.fill();
        this.block.enabled = percent === 1 // 只有完全不透明时才阻止输入
    }

    fadeIn(duration: number = DEFAULT_DURATION): Promise<void> {
        if (this.state === FADE_STATE_ENUM.FADE_IN) return Promise.resolve();
        this.state = FADE_STATE_ENUM.FADE_IN;

        return new Promise<void>((resolve) => {
            tween<{ alpha: number }>(this)
                .to(duration, {alpha: 1})
                .call(() => {
                    this.state = FADE_STATE_ENUM.IDLE;
                    resolve(); // 动画结束，使外部的 await 继续
                })
                .start();
        });
    }

    fadeOut(duration: number = DEFAULT_DURATION): Promise<void> {
        if (this.state === FADE_STATE_ENUM.FADE_OUT) return Promise.resolve();
        this.state = FADE_STATE_ENUM.FADE_OUT;

        return new Promise<void>((resolve) => {
            tween<{ alpha: number }>(this)
                .to(duration, {alpha: 0})
                .call(() => {
                    this.state = FADE_STATE_ENUM.IDLE;
                    resolve();
                })
                .start();
        });
    }

    // 立刻变黑 / 变透明
    setDark() {
        this.alpha = 1;
    }

    setClear() {
        this.alpha = 0;
    }
}
