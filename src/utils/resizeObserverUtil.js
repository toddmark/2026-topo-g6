import debounce from "lodash/debounce";

export const widthChangingCondition = (entries) => {
  let ifChange = false;

  entries.forEach((entry) => {
    // 获取当前宽度
    const currentWidth = entry.contentRect.width;

    // 如果存在上一次宽度，且当前宽度不等于上一次宽度，则宽度发生变化
    if (
      entry.target._lastWidth != null &&
      entry.target._lastWidth !== currentWidth
    ) {
      console.log(
        `宽度变化: 从 ${entry.target._lastWidth} 变为 ${currentWidth}`
      );
      ifChange = true;
    }

    // 更新上一次宽度
    entry.target._lastWidth = currentWidth;
  });

  return ifChange;
};

export const heightChangingCondition = (entries) => {
  let ifChange = false;

  entries.forEach((entry) => {
    // 获取当前宽度
    const currentHeight = entry.contentRect.height;

    // 如果存在上一次宽度，且当前宽度不等于上一次宽度，则宽度发生变化
    if (
      entry.target._lastHeight != null &&
      entry.target._lastHeight !== currentHeight
    ) {
      console.log(
        `高度变化: 从 ${entry.target._lastHeight} 变为 ${currentHeight}`
      );
      ifChange = true;
    }

    // 更新上一次宽度
    entry.target._lastHeight = currentHeight;
  });

  return ifChange;
};

export const widthOrHeightChangingCondition = (entries) => {
  const ifChange =
    widthChangingCondition(entries) || heightChangingCondition(entries);
  return ifChange;
};

export default class ResizeObserverUtil {
  resizeHandler = null;
  dom = null;
  condition = widthChangingCondition;

  addResizeListener = (params = {}) => {
    const { dom, handler, condition, timeout = 1000 } = params;
    const self = this;
    this.dom = dom;
    this.condition = condition || this.condition;
    this.resizeHandler = debounce((...args) => {
      if (!self.resizeHandler || !self.dom) {
        return;
      }

      const result = self.condition(...args);

      if (result) {
        handler(...args);
      }
    }, timeout);
    this.resizeObserver = new ResizeObserver(this.resizeHandler);
    this.resizeObserver.observe(dom);
  };

  removeResizeListener = () => {
    if (!this.resizeHandler) return;
    this.resizeObserver.unobserve(this.dom);
    this.resizeHandler.cancel();
    this.reset();
  };

  reset = () => {
    this.resizeHandler = null;
    this.dom = null;
  };
}
