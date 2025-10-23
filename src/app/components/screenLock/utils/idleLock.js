import { events } from "./config";

export default class IdleLock {
  lockTimeout = null; // 默认10分钟
  lockCallback = () => {}; // 锁定时的回调函数
  timeoutId = null;

  constructor(params = {}) {
    const { lockTimeout, lockCallback = () => {} } = params;
    this.lockTimeout = lockTimeout;
    this.lockCallback = lockCallback;
  }

  setLockTimeout = ({ lockTimeout }) => {
    this.lockTimeout = lockTimeout;
  };

  // 开始或重置空闲计时器
  startIdleTimer = () => {
    console.log("startIdleTimer");
    this.clearIdleTimer();

    // 启动计时器
    this.timeoutId = setTimeout(() => {
      this.lockCallback();
    }, this.lockTimeout);
  };

  // 清除空闲计时器
  clearIdleTimer = () => {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  };

  // 添加事件监听器
  addEventListeners = () => {
    this.removeEventListeners();
    events.forEach((event) =>
      window.addEventListener(event, this.startIdleTimer)
    );
  };

  // 移除事件监听器
  removeEventListeners = () => {
    events.forEach((event) =>
      window.removeEventListener(event, this.startIdleTimer)
    );
  };

  startUp = () => {
    this.startIdleTimer();
    this.addEventListeners();
  };

  cleanUp = () => {
    console.log("cleanUp");
    this.clearIdleTimer();
    this.removeEventListeners();
  };
}
