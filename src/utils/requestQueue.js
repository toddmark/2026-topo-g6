export default class RequestQueue {
  concurrency = 0;
  queue = [];
  current = 0;
  onQueueEmptyResolve = null;

  constructor(config = {}) {
    const { concurrency } = config;
    this.concurrency = typeof concurrency === "number" ? concurrency : 0;
  }

  enqueue = (requestPromiseFactory) => {
    this.queue.push(requestPromiseFactory); // 入队
    this.dequeue();
  };

  dequeue = () => {
    let { concurrency, queue } = this;

    while (this.current < concurrency && queue.length) {
      this.current++;
      const requestPromiseFactory = queue.shift(); // 出列
      requestPromiseFactory()
        .then(() => {
          // 成功的请求逻辑
        })
        .catch((error) => {
          // 失败
          console.log(error);
        })
        .finally(() => {
          this.current--;
          this.dequeue();
        });
    }

    // 队列执行完毕
    if (this.current === 0 && queue.length === 0) {
      if (typeof this.onQueueEmptyResolve === "function") {
        this.onQueueEmptyResolve();
        this.onQueueEmptyResolve = null;
      }
    }
  };

  resetQueue = () => {
    this.queue = []; // 请求池
    this.current = 0;
  };

  destory = () => {
    this.queue = null;
    this.current = null;
    this.concurrency = null;
    this.offQueueEmpty();
  };

  onQueueEmpty = (cb) => {
    return new Promise((resolve) => {
      this.onQueueEmptyResolve = () => {
        typeof cb === "function" && cb();
        resolve();
      };
    });
  };

  offQueueEmpty = () => {
    this.onQueueEmptyResolve = null;
  };
}
