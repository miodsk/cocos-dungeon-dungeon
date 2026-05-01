import {_decorator, Component, Node, Sprite, Layers, SpriteFrame, resources, UITransform} from 'cc';
import levels from 'db://assets/Levels/index';
import {TileManager} from "db://assets/Scripts/Tile/TileManager";
import {createUINode, randomByRange} from "db://assets/Utils";
import {ITile} from 'db://assets/Levels';
import {DataManagerInstance} from 'db://assets/Runtime/DataManager';
import {ResourceManagerInstance} from 'db://assets/Runtime/ResourceManager';
import {TILE_TYPE_ENUM} from "db://assets/Enums";

const {ccclass, property} = _decorator;

@ccclass('TileMapManager')
export class TileMapManager extends Component {


    async init() {
        const spriteFrames = await ResourceManagerInstance.loadDir("texture/tile/tile", SpriteFrame)
        const {mapInfo} = DataManagerInstance
        DataManagerInstance.tileInfo = []
        for (let [x, col] of mapInfo.entries()) {
            DataManagerInstance.tileInfo[x] = []
            for (let [y, tile] of col.entries()) {
                if (tile.src === null || tile.type === null) {
                    continue
                }
                let num = tile.src
                if ((num === 1 || num === 5 || num === 9) && (x % 2 === 0) && (y % 2 === 0)) {
                    num += randomByRange(0, 3)
                }
                const tileNode = createUINode(`tile-${x}-${y}`)
                const imgSrc = `tile (${num})`
                const spriteFrame = spriteFrames.find(item => item.name === imgSrc)
                const tileManager = tileNode.addComponent(TileManager)
                const type = tile.type
                tileManager.init(type, spriteFrame, x, y)
                DataManagerInstance.tileInfo[x][y] = tileManager
                tileNode.setParent(this.node)
            }
        }
    }


}


