<template>
  <div class="carousel-container" @mousemove="mousemoveOnContainer">
    <firstVue
      :class="playIndex === 1 ? 'active' : 'unActive'"
      :active="playIndex === 1"
      @stopPlay="stopPlay"
      @autoPlay="autoPlay"
    />
    <secondVue :class="playIndex === 2 ? 'active' : 'unActive'" />
    <topoVue
      title="张家峁视频网交换机拓扑图"
      :topologyId="topo3"
      :class="playIndex === 3 ? 'active' : 'unActive'"
      @stopPlay="stopPlay"
      @autoPlay="autoPlay"
    />
    <topoVue
      title="张家峁工控网交换机拓扑图"
      :topologyId="topo4"
      :class="playIndex === 4 ? 'active' : 'unActive'"
      @stopPlay="stopPlay"
      @autoPlay="autoPlay"
    />
  </div>
</template>

<script>
import firstVue from "./components/carouselParts/first.vue";
import secondVue from "./components/carouselParts/second.vue";
import topoVue from "./components/carouselParts/topo.vue";
import settingService from "@/api/monitor/settingService.js";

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
      playIndex: 1,
      topo3: null,
      topo4: null,
      moveTimer: null,
    };
  },

  beforeDestroy() {
    clearInterval(this.timer);
  },
  mounted() {
    this.autoPlay();
    this.getTopoIds();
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
    },
    getTopoIds() {
      settingService.get("zjm_widescreen_topo3").then((res) => {
        if (res.status === 200) {
          this.topo3 = parseInt(res.data);
        }
      });
      settingService.get("zjm_widescreen_topo4").then((res) => {
        if (res.status === 200) {
          this.topo4 = parseInt(res.data);
        }
      });
    },
    mousemoveOnContainer() {
      this.stopPlay();
      clearTimeout(this.moveTimer);
      this.moveTimer = setTimeout(() => {
        this.autoPlay();
        this.isMove = false;
      }, 1000);
    },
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
