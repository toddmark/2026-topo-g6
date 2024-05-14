import debounce from "lodash/debounce";

export default class ResizeObserverUtil {
  resizeHandler = null;
  dom = null;

  addResizeListener = (params = {}) => {
    const { dom, handler, timeout = 100 } = params;
    this.dom = dom;
    this.resizeHandler = debounce(handler, timeout);
    this.resizeObserver = new ResizeObserver(this.resizeHandler);
    this.resizeObserver.observe(dom);
  };

  removeResizeListener = () => {
    if (!this.resizeHandler) return;
    this.resizeObserver.unobserve(this.dom);
    this.reset();
  };

  reset = () => {
    this.resizeHandler = null;
    this.dom = null;
  };
}
