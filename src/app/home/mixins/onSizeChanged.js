export default {
  data() {
    return {
      __resizeObserver: null,
      __observerElements: [],
      __observerHandlers: [],
      __observerWaits: [],
      __observerTimers: []
    }
  },
  methods: {
    $watchSizeChanged(element, onSizeChangedHandler, waitMillisecond = 200) {
      if (!this.$data.__resizeObserver) {
        this.$data.__resizeObserver = new ResizeObserver(elements => {
          elements.forEach(element => {
            let index = this.$data.__observerElements.indexOf(element.target);
            if (index >= 0) {
              let timer = this.$data.__observerTimers[index]
              if(timer) {
                clearTimeout(timer)
              }
              try {
                this.$data.__observerTimers[index] = setTimeout(this.$data.__observerHandlers[index], this.$data.__observerWaits[index])
              } catch (error) {
                console.error("ObserverHandler execute failed", element, error)
              }

            }
          });
        });
      }
      if (this.$data.__observerElements.indexOf(element) < 0) {
        this.$data.__observerElements.push(element);
        this.$data.__observerHandlers.push(onSizeChangedHandler);
        let timer = null
        this.$data.__observerTimers.push(timer)
        this.$data.__observerWaits.push(waitMillisecond);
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
      this.$data.__observerWaits = null;
      this.$data.__observerTimers && this.$data.__observerTimers.forEach(timer => {
        timer && clearTimeout(timer)
        timer = null
      })
      this.$data.__observerTimers = null
    }
  },
}
