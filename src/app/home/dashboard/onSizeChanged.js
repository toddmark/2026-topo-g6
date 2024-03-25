export default {
  data() {
    return {
      resizeObserver: null,
      observerElements: [],
      observerHandlers: [],
      observerLastTimestamps: [],
      observerWaits: [],
    }
  },
  methods: {
    $watchSizeChanged(element, onSizeChangedHandler, waitMillisecond) {
      if (!this.resizeObserver) {
        this.resizeObserver = new ResizeObserver(elements => {
          elements.forEach(element => {
            let index = this.observerElements.indexOf(element.target);
            if (index >= 0) {
              let lastTimestamp = this.observerLastTimestamps[index] || 0;
              if (Date.now() - lastTimestamp >= (this.observerWaits[index] || 0)) {
                this.observerLastTimestamps[index] = Date.now();
                try {
                  this.observerHandlers[index](element);
                } catch (error) {
                  console.error("ObserverHandler execute failed", element, error)
                }
              }
            }
          });
        });
      }
      if (this.observerElements.indexOf(element) < 0) {
        this.observerElements.push(element);
        this.observerHandlers.push(onSizeChangedHandler);
        this.observerLastTimestamps.push(0);
        this.observerWaits.push(waitMillisecond || 200);
        this.$nextTick(() => {
          this.resizeObserver.observe(element);
        })
      }
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
      this.observerElements = null;
      this.observerHandlers = null;
      this.observerLastTimestamps = null;
      this.observerWaits = null;
    }
  },
}
