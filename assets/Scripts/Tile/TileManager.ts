import {_decorator, Component, Sprite, SpriteFrame, UITransform} from 'cc';
import {TILE_TYPE_ENUM} from 'db://assets/Enums';

const {ccclass, property} = _decorator;
export const TILE_WIDTH = 65
export const TILE_HEIGHT = 65

@ccclass('TileManager')
export class TileManager extends Component {
    type: TILE_TYPE_ENUM
    moveAble: boolean
    turnAble: boolean

    init(type: TILE_TYPE_ENUM, spriteFrame: SpriteFrame, colIndex: number, rowIndex: number) {
        this.type = type

        switch (type) {
            case TILE_TYPE_ENUM.WALL_ROW:
            case TILE_TYPE_ENUM.WALL_COLUMN:
            case TILE_TYPE_ENUM.WALL_LEFT_TOP:
            case TILE_TYPE_ENUM.WALL_RIGHT_TOP:
            case TILE_TYPE_ENUM.WALL_LEFT_BOTTOM:
            case TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM:
                this.moveAble = false
                this.turnAble = false
                break
            case TILE_TYPE_ENUM.CLIFF_RIGHT:
            case TILE_TYPE_ENUM.CLIFF_CENTER:
            case TILE_TYPE_ENUM.CLIFF_LEFT:
                this.moveAble = false
                this.turnAble = true
                break
            default:
                this.moveAble = true
                this.turnAble = true
                break
        }


        const sprite = this.addComponent(Sprite)
        sprite.spriteFrame = spriteFrame

        const transform = this.getComponent(UITransform)
        transform.setContentSize(TILE_WIDTH, TILE_HEIGHT)

        this.node.setPosition(colIndex * TILE_WIDTH, -rowIndex * TILE_HEIGHT)
    }


}


