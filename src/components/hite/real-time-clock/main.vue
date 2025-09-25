<template>
  <div>{{ formattedTime }}</div>
</template>

<script>
export default {
  name: "HiteRealTimeClock",
  props: {
    time: {
      type: [Number, Date],
    },
  },
  data() {
    return {
      initialTime: null,
      currentTime: null,
      localStartTimestamp: null,
    };
  },
  computed: {
    formattedTime() {
      if (this.currentTime) {
        const year = this.currentTime.getFullYear();
        const month = String(this.currentTime.getMonth() + 1).padStart(2, "0");
        const date = String(this.currentTime.getDate()).padStart(2, "0");
        const hours = String(this.currentTime.getHours()).padStart(2, "0");
        const minutes = String(this.currentTime.getMinutes()).padStart(2, "0");
        const seconds = String(this.currentTime.getSeconds()).padStart(2, "0");

        return `${year}年${month}月${date}日 ${hours}:${minutes}:${seconds}`;
      } else {
        return "";
      }
    },
  },
  watch: {
    time: {
      handler(val) {
        this.pauseClock(); // 每次新值传进来先清除计时
        if (val) {
          this.initClock({ time: val });
          this.startClock();
        } else {
          this.resetClock();
        }
      },
      immediate: true,
    },
  },
  beforeDestroy() {
    this.pauseClock();
  },
  methods: {
    initClock({ time } = {}) {
      this.initialTime = time instanceof Date ? time : new Date(time);
      this.currentTime = new Date(time);
      this.localStartTimestamp = Date.now();
    },
    resetClock() {
      this.initialTime = null;
      this.currentTime = null;
      this.localStartTimestamp = null;
    },
    startClock() {
      this.updateClock();
    },
    updateClock() {
      const nowTimestamp = Date.now(); // 获取当前时间戳
      const elapsed = nowTimestamp - this.localStartTimestamp; // 从localStartTime开始，计算当前过去多久 unit: ms
      this.currentTime = new Date(this.initialTime.getTime() + elapsed); // 以初试时间为起点，计算当前时间

      const delay = 1000 - (nowTimestamp % 1000); // 计算剩余定时时间，保证一秒更新一次
      this.timeoutId = setTimeout(this.updateClock, delay);
    },
    pauseClock() {
      clearTimeout(this.timeoutId);
    },
  },
};
</script>
