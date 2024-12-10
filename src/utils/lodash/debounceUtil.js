import { debounce } from "lodash";

export default class DebounceUtil {
  funcMap = new Map();

  add(func, ...args) {
    const has = this.funcMap.has(func);

    if (has) return;

    this.funcMap.set(func, debounce(func, ...args));
  }

  call(func, ...args) {
    const handler = this.funcMap.get(func);

    if (!handler) {
      console.error("function is deleted");
      return;
    }

    handler(...args);
  }

  get(func) {
    const handler = this.funcMap.get(func);

    if (!handler) {
      console.error("function is deleted");
      return;
    }

    return handler;
  }

  remove(func) {
    const has = this.funcMap.has(func);

    if (!has) return;

    const handler = this.funcMap.get(func);
    handler.cancel();

    this.funcMap.delete(func);
  }

  removeAll() {
    this.funcMap.forEach((value, func) => {
      const handler = this.funcMap.get(func);
      handler.cancel();

      this.funcMap.delete(func);
    });
  }
}
