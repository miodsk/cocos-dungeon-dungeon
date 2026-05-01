/****
 1:需要知道animationClip
 2:需要有播放动画的能力
 */
import {
    AnimationClip, Node, Animation,
    Sprite, SpriteFrame, UITransform, animation
} from "cc";
import {StateMachine} from "./StateMachine";
import {ResourceManagerInstance} from "db://assets/Runtime/ResourceManager";

const ANIMATION_SPEED = 1 / 8
export default class State {
    // State 是状态机链路里的最末端：
    // 顶层状态机 / 子状态机最终都会落到某一个具体 State，
    // 而这个 State 的职责只有两件事：
    // 1. 异步加载这一组动画帧
    // 2. 在 run() 时把这组帧播到 fsm.animationComponent 上
    animationClip: AnimationClip | null = null
    animationComponent: Animation | null = null

    constructor(private fsm: StateMachine, private path: string, private wrapMode: AnimationClip.WrapMode = AnimationClip.WrapMode.Normal) {
        // 创建 State 时就立即开始加载它自己的动画资源
        this.init()
    }

    async init() {

        // path 对应一组 SpriteFrame 资源目录，例如：
        // texture/player/idle/top
        // texture/player/turnleft/left
        const promise = ResourceManagerInstance.loadDir(this.path, SpriteFrame)

        // 把这次异步加载挂到顶层状态机的 waitingList 里，
        // 让 PlayerStateMachine.init() 能统一 await 所有 State 的资源加载完成。
        this.fsm.waitingList.push(promise)
        const spriteFrames = await promise

        // 资源名里通常带数字编号，这里按数字排序，保证动画播放顺序正确
        spriteFrames.sort((a, b) => {
            const numA = parseInt(a.name.match(/\d+/)?.[0] ?? '0');
            const numB = parseInt(b.name.match(/\d+/)?.[0] ?? '0');
            return numA - numB;
        });

        // 每个 State 自己构建一个 AnimationClip
        this.animationClip = new AnimationClip();
        this.animationComponent = this.fsm.animationComponent

        // 这里使用 ObjectTrack 去驱动 Sprite.spriteFrame，
        // 本质上就是“按时间不断切换图片帧”来形成逐帧动画。
        const track = new animation.ObjectTrack(); // 创建一个向量轨道
        track.path = new animation.TrackPath().toComponent(Sprite).toProperty('spriteFrame')

        // 每一帧都映射到一个时间点：
        // index * ANIMATION_SPEED = 这一帧何时出现
        const frames: Array<[number, SpriteFrame]> = spriteFrames.map((frame, index) => [index * ANIMATION_SPEED, frame])

        track.channel.curve.assignSorted(frames)

        this.animationClip.addTrack(track)

        // name 主要用于动画结束时识别当前播的是哪一类动画（例如 turn）
        this.animationClip.name = this.path
        this.animationClip.duration = frames.length * ANIMATION_SPEED;
        this.animationClip.wrapMode = this.wrapMode
    }

    run() {
        // run() 就是“真正播放这个状态对应动画”的时刻：
        // 1. 把当前 State 的 clip 设为默认动画
        // 2. 立刻播放
        if (this.fsm.animationComponent.defaultClip?.name === this.animationClip?.name) return
        this.fsm.animationComponent.defaultClip = this.animationClip
        this.fsm.animationComponent.play()
    }

}
