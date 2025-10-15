export default class SetTimeoutUtil {
  timerId = null; // 定时器ID
  delay = 10000; // 默认间隔时间（毫秒）
  callbacks = []; // 回调函数数组

  constructor(options = {}) {
    const { delay = 10000, callbacks = [] } = options;
    // 初始化参数
    this.delay = delay;

    // 添加回调函数（支持多个）
    callbacks.forEach((callback) => this.addCallback({ callback }));
  }

  // 添加回调函数（支持多个）
  addCallback = ({ callback }) => {
    if (typeof callback === "function") {
      this.callbacks.push(callback);
    }
  };

  // 启动定时器
  startTimer = () => {
    this.clearTimer(); // 清除之前的定时器

    this.timerId = setTimeout(() => {
      this.callbacks.forEach((fn) => fn());
    }, this.delay);
  };

  // 清理定时器
  clearTimer = () => {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  };

  // 销毁实例时自动清理
  destroy = () => {
    this.clearTimer();
    this.callbacks = [];
  };
}
