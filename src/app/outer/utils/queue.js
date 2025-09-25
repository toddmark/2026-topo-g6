export default class Queue {
  constructor() {
    this.queue = [];
  }

  add(item) {
    this.queue.push(item);
  }

  run() {
    while (!this.isEmpty()) {
      const item = this.remove();
      item.func();
    }
  }

  remove() {
    return this.queue.shift();
  }

  clear() {
    this.queue = [];
  }

  isEmpty() {
    return this.queue.length === 0;
  }
}
