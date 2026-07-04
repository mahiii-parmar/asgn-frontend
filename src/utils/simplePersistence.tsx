const storageMock = {
  length: 0,
  getItem() {},
  setItem() {},
  removeItem() {},
  clear() {}
};

class NamespacedLocalStorage {
  private localStorage: Storage;
  private key: string;

  constructor(localStorage: Storage, key: string) {
    this.localStorage = localStorage;
    this.key = key;
  }

  _makeKey(key: string) {
    return `${this.key}__${key}`;
  }

  getItem(name: string) {
    return this.localStorage.getItem(this._makeKey(name));
  }

  setItem(name: string, value: string) {
    return this.localStorage.setItem(this._makeKey(name), value);
  }

  removeItem(name: string) {
    return this.localStorage.removeItem(this._makeKey(name));
  }

    clear(): void {
    const prefix = `${this.key}__`;
    const keysToRemove: string[] = [];

    for (let i = 0; i < this.localStorage.length; i++) {
      const key = this.localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((key) => {
      this.localStorage.removeItem(key);
    });
  }
}

export class BrowserPersistence {
  static KEY = 'SAGE_BROWSER_PERSISTENCE';
  private storage: NamespacedLocalStorage;

  constructor(localStorage = globalThis.localStorage || storageMock) {
    this.storage = new NamespacedLocalStorage(
      localStorage,
      BrowserPersistence.KEY
    );
  }

  getRawItem(name: string) {
    return this.storage.getItem(name);
  }

  getItem(name: string) {
    const now = Date.now();
    const item = this.storage.getItem(name);

    if (!item) return undefined;

    const { value, ttl, timeStored } = JSON.parse(item);
    if (ttl && now - timeStored > ttl * 1000) {
      this.storage.removeItem(name);
      return undefined;
    }
    return JSON.parse(value);
  }

  setItem(name: string, value: string, ttl: number = 0) {
    const timeStored = Date.now();
    this.storage.setItem(
      name,
      JSON.stringify({
        value: JSON.stringify(value),
        timeStored,
        ttl
      })
    );
  }

  removeItem(name: string) {
    this.storage.removeItem(name);
  }

  clear(): void {
    this.storage.clear();
  }
}