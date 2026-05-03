import {_decorator, Component, Sprite, SpriteFrame, UITransform, director, Input, input} from 'cc';
import {TILE_TYPE_ENUM} from 'db://assets/Enums';
import {FadeManagerInstance} from '../../Runtime/FadeManager';
import {SCENE_ENUM} from 'db://assets/Enums';

const {ccclass, property} = _decorator;

@ccclass('StartManager')
export class StartManager extends Component {
    async onLoad() {
        input.once(Input.EventType.TOUCH_START, this.handleStart, this)
        await FadeManagerInstance.fadeOut(2)

    }

    async handleStart() {
        await FadeManagerInstance.fadeIn(2)
        director.loadScene(SCENE_ENUM.BATTLE)
    }

}


