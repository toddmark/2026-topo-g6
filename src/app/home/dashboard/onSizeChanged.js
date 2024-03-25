export default {
  data() {
    return {
      __resizeObserver: null,
      __observerElements: [],
      __observerHandlers: [],
      __observerLastTimestamps: [],
      __observerWaits: [],
    }
  },
  methods: {
    $watchSizeChanged(element, onSizeChangedHandler, waitMillisecond) {
      if (!this.$data.__resizeObserver) {
        this.$data.__resizeObserver = new ResizeObserver(elements => {
          elements.forEach(element => {
            let index = this.$data.__observerElements.indexOf(element.target);
            if (index >= 0) {
              let lastTimestamp = this.$data.__observerLastTimestamps[index] || 0;
              if (Date.now() - lastTimestamp >= (this.$data.__observerWaits[index] || 0)) {
                this.$data.__observerLastTimestamps[index] = Date.now();
                try {
                  this.$data.__observerHandlers[index](element);
                } catch (error) {
                  console.error("ObserverHandler execute failed", element, error)
                }
              }
            }
          });
        });
      }
      if (this.$data.__observerElements.indexOf(element) < 0) {
        this.$data.__observerElements.push(element);
        this.$data.__observerHandlers.push(onSizeChangedHandler);
        this.$data.__observerLastTimestamps.push(0);
        this.$data.__observerWaits.push(waitMillisecond || 200);
        this.$nextTick(() => {
          this.$data.__resizeObserver.observe(element);
        })
      }
    }
  },
  beforeDestroy() {
    if (this.$data.__resizeObserver) {
      this.$data.__resizeObserver.disconnect();
      this.$data.__resizeObserver = null;
      this.$data.__observerElements = null;
      this.$data.__observerHandlers = null;
      this.$data.__observerLastTimestamps = null;
      this.$data.__observerWaits = null;
    }
  },
}
