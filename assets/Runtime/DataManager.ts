import {ITile} from '../Levels/index';
import {TileManager} from "db://assets/Scripts/Tile/TileManager";
import {PlayerManager} from "db://assets/Scripts/Player/PlayerManager";
import {WoodenSkeletonManager} from "db://assets/Scripts/WoodenSkeleton/WoodenSkeletonManager";
import {IronSkeletonManager} from "db://assets/Scripts/IronSkeleton/IronSkeletonManager";
import {BurstManager} from "db://assets/Scripts/Burst/BurstManager";
import {DoorManager} from "db://assets/Scripts/Door/DoorManager";
import {SpikesManager} from "db://assets/Scripts/Spikes/SpikesManager";
import {SmokeManager} from "db://assets/Scripts/Smoke/SomkeManager";
import type {IEntity} from "db://assets/Levels/index";
import type {ISpike} from "db://assets/Scripts/Spikes/SpikesManager";

export interface IPlayerRecord extends IEntity {
    targetX: number;
    targetY: number;
    isMoving: boolean;
}

export interface ISpikeRecord extends ISpike {
    totalCount: number;
}

export interface IRecord {
    player: IPlayerRecord;
    enemies: IEntity[];
    bursts: IEntity[];
    spikes: ISpikeRecord[];
    door: IEntity;
}

class DataManager {
    private static instance: DataManager;

    mapInfo: ITile[][] = [];
    mapRowCount = 0;
    mapColCount = 0;
    levelIndex: number = 1;
    player: PlayerManager | null = null;
    enemies: (WoodenSkeletonManager | IronSkeletonManager)[] = []
    bursts: BurstManager[] = []
    door: DoorManager | null = null
    tileInfo: Array<TileManager[]> = []
    smokes: SmokeManager[] = []
    spikes: SpikesManager[] = []
    records: IRecord[] = []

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
        this.player = null;
        this.enemies = []
        this.tileInfo = []
        this.spikes = []
        this.smokes = []
        this.records = []
    }
}

export const DataManagerInstance = DataManager.getInstance();
