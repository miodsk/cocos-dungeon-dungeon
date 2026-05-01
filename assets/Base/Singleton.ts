export default class Singleton {
    private static instance: Singleton;

    constructor() {

    }

    public static getInstance<T>(): Singleton {
        if (!Singleton.instance) {
            Singleton.instance = new Singleton();
        }
        return Singleton.instance;
    }
}