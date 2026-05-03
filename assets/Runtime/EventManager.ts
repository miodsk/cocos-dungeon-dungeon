import {ITile} from '../Levels/index';

interface IItem {
    func: Function,
    ctx: any
}

class EventManager {
    private static instance: EventManager;

    private eventDic: Map<string, IItem[]> = new Map<string, IItem[]>()

    on(eventName: string, callback: Function, ctx?: any) {
        if (!this.eventDic.has(eventName)) {
            this.eventDic.set(eventName, []);
        }
        this.eventDic.get(eventName)?.push({
            func: callback,
            ctx: ctx
        });
    }

    off(eventName: string, callback: Function, ctx?: any) {
        if (!this.eventDic.has(eventName)) {
            return;
        }
        const callbacks = this.eventDic.get(eventName);
        const index = callbacks?.findIndex(item => {
            if (ctx === undefined) {
                return item.func === callback;
            }
            return item.func === callback && item.ctx === ctx;
        })
        if (index !== undefined && index > -1) {
            callbacks?.splice(index, 1);
        }
    }

    emit(eventName: string, ...args: any[]) {
        this.eventDic.get(eventName)?.forEach(item => {
            item.ctx ? item.func.apply(item.ctx, args) : item.func(...args);
        });
    }

    clear() {
        this.eventDic.clear();
    }

    static getInstance(): EventManager {
        if (!EventManager.instance) {
            EventManager.instance = new EventManager();
        }
        return EventManager.instance;
    }
}

export const EventManagerInstance = EventManager.getInstance();
