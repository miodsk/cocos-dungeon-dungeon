import {ITile} from '../Levels/index';
import {SpriteFrame, resources} from 'cc';

class ResourceManager {
    public static instance: ResourceManager;

    loadDir(path: string, type = SpriteFrame): Promise<SpriteFrame[]> {
        return new Promise((resolve, reject) => {
            resources.loadDir(path, type, (err, assets) => {
                if (err) {
                    reject(err);
                    return
                } else {
                    resolve(assets);
                }
            });
        })
    }

    static getInstance(): ResourceManager {
        if (!ResourceManager.instance) {
            ResourceManager.instance = new ResourceManager();
        }
        return ResourceManager.instance;
    }
}

export const ResourceManagerInstance = ResourceManager.getInstance();