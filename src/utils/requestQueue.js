export default class RequestQueue {
  concurrency = null;
  queue = [];
  current = 0;

  constructor(config = {}) {
    const { concurrency } = config;
    this.concurrency = typeof concurrency === "number" ? concurrency : 6;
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
  };

  resetQueue = () => {
    this.queue = []; // 请求池
    this.current = 0;
  };

  destoryQueue = () => {
    this.queue = null; // 请求池
    this.current = null;
  };

  onQueueEmpty = () => {};
}

// export const handQueue = (
//   reqs // 请求总数
// ) => {
//   reqs = reqs || [];

//   const requestQueue = (concurrency) => {
//     concurrency = concurrency || 6; // 最大并发数
//     const queue = []; // 请求池
//     let current = 0;

//     const dequeue = () => {
//       while (current < concurrency && queue.length) {
//         current++;
//         const requestPromiseFactory = queue.shift(); // 出列
//         requestPromiseFactory()
//           .then(() => {
//             // 成功的请求逻辑
//           })
//           .catch((error) => {
//             // 失败
//             console.log(error);
//           })
//           .finally(() => {
//             current--;
//             dequeue();
//           });
//       }
//     };

//     return (requestPromiseFactory) => {
//       queue.push(requestPromiseFactory); // 入队
//       dequeue();
//     };
//   };

//   const enqueue = requestQueue(6);

//   for (let i = 0; i < reqs.length; i++) {
//     enqueue(() => axios.get("/api/test" + i));
//   }
// };
