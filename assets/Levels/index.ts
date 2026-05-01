import level1 from './level1';
import level2 from './level2';
import type {TILE_TYPE_ENUM, ENTITY_STATE_ENUM, DIRECTION_ENUM, ENTITY_TYPE_ENUM} from '../Enums/index';

export interface ITile {
    src: number | null;
    type: TILE_TYPE_ENUM | null;
}

export interface IEntity {
    x: number;
    y: number;
    state: ENTITY_STATE_ENUM;
    direction: DIRECTION_ENUM;
    type: ENTITY_TYPE_ENUM;
    id: string;
}

export interface ILevel {
    mapInfo: ITile[][];
}

const levels: Record<string, ILevel> = {
    'level1': level1,
    'level2': level2,
};

export default levels;