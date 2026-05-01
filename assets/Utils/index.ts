import {Node, UITransform, Layers} from 'cc';

export const createUINode = (name: string) => {
    const node = new Node(name)
    node.layer = 1 << Layers.nameToLayer('UI_2D')
    const transform = node.addComponent(UITransform)
    transform.setAnchorPoint(0, 1)
    return node
}

export const randomByRange = (min: number, max: number) => {
    return Math.floor(Math.random() * (max - min + 1)) + min
}