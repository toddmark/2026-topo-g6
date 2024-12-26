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
        .then((args) => {
          // 成功的请求逻辑
          return args;
        })
        .catch((error) => {
          // 失败
          console.log(error);
        })
        .then((args = {}) => {
          console.log(args.next);
          const { next = true, ifExecEmptyResolve = true } = args;

          if (next) {
            this.current--;
            this.dequeue();
          }

          if (ifExecEmptyResolve) {
            this.execEmptyResolve();
          }
        });
    }

    // 队列执行完毕
    if (this.current === 0 && queue.length === 0) {
      this.execEmptyResolve();
    }
  };

  resetQueue = () => {
    this.queue = []; // 请求池
    this.current = 0;
  };

  clearQueue = () => {
    this.queue = []; // 请求池
    this.current = 0;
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

  execEmptyResolve = () => {
    if (typeof this.onQueueEmptyResolve === "function") {
      this.onQueueEmptyResolve();
      this.onQueueEmptyResolve = null;
    }
  };

  offQueueEmpty = () => {
    this.onQueueEmptyResolve = null;
  };
}
