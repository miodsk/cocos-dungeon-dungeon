import {DrawManager, DEFAULT_DURATION} from "db://assets/UI/DrawManager";
import {createUINode} from "db://assets/Utils";
import {Node, RenderRoot2D, game, director} from "cc";


class FadeManager {
    private static instance: FadeManager;
    private _fader: DrawManager = null

    static getInstance(): FadeManager {
        if (!FadeManager.instance) {
            FadeManager.instance = new FadeManager();
        }
        return FadeManager.instance;
    }

    get fader() {
        if (this._fader) {
            return this._fader
        }
        const root = createUINode('FadeLayer')
        root.addComponent(RenderRoot2D)
        const fadeNode = createUINode('FadeNode')
        fadeNode.setParent(root)
        this._fader = fadeNode.addComponent(DrawManager)
        this._fader.init()
        director.addPersistRootNode(root)
        return this._fader
    }

    fadeIn(duration: number = DEFAULT_DURATION) {
        return this.fader.fadeIn(duration)
    }

    fadeOut(duration: number = DEFAULT_DURATION) {
        return this.fader.fadeOut(duration)
    }

}

export const FadeManagerInstance = FadeManager.getInstance();