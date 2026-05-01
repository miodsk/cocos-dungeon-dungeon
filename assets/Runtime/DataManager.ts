import {ITile} from '../Levels/index';
import {TileManager} from "db://assets/Scripts/Tile/TileManager";
import {PlayerManager} from "db://assets/Scripts/Player/PlayerManager";
import {WoodenSkeletonManager} from "db://assets/Scripts/WoodenSkeleton/WoodenSkeletonManager";

class DataManager {
    private static instance: DataManager;

    mapInfo: ITile[][] = [];
    mapRowCount = 0;
    mapColCount = 0;
    levelIndex: number = 1;
    player: PlayerManager | null = null;
    enemies: WoodenSkeletonManager[] = []
    tileInfo: Array<TileManager[]> = []

    static getInstance(): DataManager {
        if (!DataManager.instance) {
            DataManager.instance = new DataManager();
        }
        return DataManager.instance;
    }

    reset() {
        this.mapInfo = [];
        this.mapRowCount = 0;
        this.mapColCount = 0;
        this.levelIndex = 1;
        this.player = null;
        this.enemies = []
        this.tileInfo = []
    }
}

export const DataManagerInstance = DataManager.getInstance();