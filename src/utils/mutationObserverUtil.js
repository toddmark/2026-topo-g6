import debounce from "lodash/debounce";

export default class MutationObserverUtil {
  debouncedHandler = null;
  dom = null;
  mutationObserver = null;

  addListener = (params = {}) => {
    const { dom, handler, options = {}, timeout = 1000 } = params;
    this.dom = dom;
    this.debouncedHandler = debounce(() => handler(), timeout);
    this.mutationObserver = new MutationObserver(this.debouncedHandler);
    this.mutationObserver.observe(dom, options);
  };

  removeListener = () => {
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
    }

    if (this.debouncedHandler) {
      this.debouncedHandler.cancel();
    }

    this.reset();
  };

  reset = () => {
    this.debouncedHandler = null;
    this.dom = null;
    this.mutationObserver = null;
  };
}
