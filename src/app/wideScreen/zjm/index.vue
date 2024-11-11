<template>
  <div class="carousel-container">
    <firstVue :class="playIndex === 1 ? 'active' : 'unActive'" />
    <secondVue :class="playIndex === 2 ? 'active' : 'unActive'" />
    <topoVue
      :topologyId="topo3"
      :class="playIndex === 3 ? 'active' : 'unActive'"
      title="张家峁视频网交换机拓扑图"
      @stopPlay="stopPlay"
      @autoPlay="autoPlay"
    />
    <topoVue
      :topologyId="topo4"
      :class="playIndex === 4 ? 'active' : 'unActive'"
      title="张家峁工控网交换机拓扑图"
      @stopPlay="stopPlay"
      @autoPlay="autoPlay"
    />
  </div>
</template>

<script>
import firstVue from "./components/carouselParts/first.vue";
import secondVue from "./components/carouselParts/second.vue";
import topoVue from "./components/carouselParts/topo.vue";

export default {
  name: "HportalIndex",
  components: {
    firstVue,
    secondVue,
    topoVue,
  },
  data() {
    return {
      timer: null,
      interval: 5,
      playIndex: 2,
      topo3: null,
      topo4: null,
    };
  },

  beforeDestroy() {
    clearInterval(this.timer);
  },
  mounted() {
    this.autoPlay();
    try {
      if (window.localStorage.getItem("topo3")) {
        this.topo3 = parseInt(window.localStorage.getItem("topo3"));
      } else {
        // !时间紧，任务重，代码质量是虚空
        this.topo3 = 123;
      }
      if (window.localStorage.getItem("topo4")) {
        this.topo4 = parseInt(window.localStorage.getItem("topo4"));
      } else {
        // !时间紧，任务重，代码质量是虚空
        this.topo4 = 123;
      }
    } catch (error) {
      console.log("🚀 ~ mounted ~ error:", error)
    }
  },

  methods: {
    autoPlay() {
      this.timer = setInterval(() => {
        this.playIndex++;
        if (this.playIndex > 4) {
          this.playIndex = 1;
        }
      }, this.interval * 1000);
    },

    stopPlay() {
      clearInterval(this.timer);
      this.timer = null;
    }
  },
};
</script>

<style lang="scss" scoped>
.carousel-container {
  width: 100%;
  height: 100%;
}
.active {
  position: relative;
  width: 100%;
  z-index: 1;
  opacity: 1;
  pointer-events: initial;
}
.unActive {
  position: absolute;
  width: 100%;
  z-index: -99;
  opacity: 0;
  pointer-events: none;
}
</style>
