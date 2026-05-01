import {_decorator, Component, Node} from 'cc';
import {TileMapManager} from "db://assets/Scripts/Tile/TileMapManager";
import {PlayerManager} from "db://assets/Scripts/Player/PlayerManager";
import {createUINode} from "db://assets/Utils";
import {ITile, ILevel} from 'db://assets/Levels';
import {DataManagerInstance} from 'db://assets/Runtime/DataManager';
import {TILE_WIDTH, TILE_HEIGHT} from "db://assets/Scripts/Tile/TileManager";
import {WoodenSkeletonManager} from "db://assets/Scripts/WoodenSkeleton/WoodenSkeletonManager";
import {DoorManager} from "db://assets/Scripts/Door/DoorManager";

const {ccclass, property} = _decorator;
import levels from 'db://assets/Levels/index';
import {EventManagerInstance} from "db://assets/Runtime/EventManager";
import {EVENT_ENUM} from "db://assets/Enums";

@ccclass('BattleManager')
export class BattleManager extends Component {
    levelInfo: ILevel | null = null
    stageNode: Node | null = null
    playerNode: Node | null = null
    doorNode: Node | null = null

    onLoad() {
        EventManagerInstance.on(EVENT_ENUM.NEXT_LEVEL, this.nextLevel, this)
    }

    onDestroy() {
        EventManagerInstance.off(EVENT_ENUM.NEXT_LEVEL, this.nextLevel,)
    }

    start() {
        this.initLevel()
    }

    private initLevel() {
        const level = levels[`level${DataManagerInstance.levelIndex}`]
        if (level) {
            this.clearCurrentLevel()
            this.levelInfo = level
            DataManagerInstance.mapInfo = level.mapInfo
            DataManagerInstance.mapRowCount = level.mapInfo[0].length
            DataManagerInstance.mapColCount = level.mapInfo.length
            this.levelInfo = level
            this._generateTileMap()
            this._generatePlayer()
            this._generateWoodenSkeleton()
            this._generateDoor()
        }

    }

    update(deltaTime: number) {

    }

    nextLevel() {
        DataManagerInstance.levelIndex++
        this.initLevel()
    }

    clearCurrentLevel() {
        if (this.stageNode) {
            this.stageNode.destroyAllChildren()
            DataManagerInstance.reset()
        }
    }

    private async _generateTileMap() {
        const stage = createUINode('stage')
        this.stageNode = stage
        stage.setParent(this.node)
        const tileMap = new Node()
        tileMap.setParent(stage)
        const tileMapManager = tileMap.addComponent(TileMapManager)
        await tileMapManager.init()
        this.adaptPos()
    }

    private async _generatePlayer() {
        const playerNode = createUINode('player')
        this.playerNode = playerNode
        playerNode.setParent(this.stageNode!)
        const playerManager = playerNode.addComponent(PlayerManager)
        await playerManager.init()
        EventManagerInstance.emit(EVENT_ENUM.PLAYER_BORN)
    }

    private async _generateDoor() {
        const doorNode = createUINode('door')
        this.doorNode = doorNode
        doorNode.setParent(this.stageNode!)
        const doorManager = doorNode.addComponent(DoorManager)
        await doorManager.init({x: 7, y: 8})
    }

    private async _generateWoodenSkeleton() {
        const woodenSkeletonNode1 = createUINode('woodenSkeleton')
        const woodenSkeletonNode2 = createUINode('woodenSkeleton')
        woodenSkeletonNode1.setParent(this.stageNode!)
        woodenSkeletonNode2.setParent(this.stageNode!)
        const woodenSkeletonManager1 = woodenSkeletonNode1.addComponent(WoodenSkeletonManager)
        const woodenSkeletonManager2 = woodenSkeletonNode2.addComponent(WoodenSkeletonManager)
        DataManagerInstance.enemies.push(woodenSkeletonManager1, woodenSkeletonManager2)
        await woodenSkeletonManager1.init({x: 2, y: 4})
        await woodenSkeletonManager2.init({x: 7, y: 7})
    }


    adaptPos() {
        const disX = Math.floor(DataManagerInstance.mapColCount / 2) * TILE_WIDTH
        const disY = Math.floor(DataManagerInstance.mapRowCount / 2) * TILE_HEIGHT + 80
        this.stageNode.setPosition(-disX, disY)
    }


}


