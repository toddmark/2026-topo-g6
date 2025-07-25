<template>
  <div class="carousel-container" @mousemove="mousemoveOnContainer">
    <index :class="playIndex === 1 ? 'active' : 'unActive'" />
    <topoVue key="topo1" :title="topo1Label" :topologyId="topo1" :class="playIndex === 2 ? 'active' : 'unActive'"
      @stopPlay="stopPlay" @autoPlay="autoPlay" :config="widescreenConfig" />
    <!-- <topoVue key="topo2" :title="topo2Label" :topologyId="topo2" :class="playIndex === 3 ? 'active' : 'unActive'"
      @stopPlay="stopPlay" @autoPlay="autoPlay" :config="widescreenConfig"/> -->
  </div>
</template>

<script>
import index from "./components/carouselParts/index.vue";
import secondVue from "./components/carouselParts/second.vue";
import topoVue from "./components/carouselParts/topo.vue";
import settingService from "@/api/monitor/settingService.js";


export default {
  name: "HportalIndex",
  components: {
    index,
    secondVue,
    topoVue,
  },
  data() {
    return {
      timer: null,
      interval: 5,
      playIndex: 1,
      topo1: null,
      topo2: null,
      topo1Label: '中煤新集刘庄矿业网管运营大屏',
      topo2Label: '中煤新集刘庄矿业网管运营大屏',
      moveTimer: null,
      configShow: false,
      widescreenConfig: {},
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
    autoPlay(payload) {
      if (payload) {
        this.configShow = payload.configShow;
      }
      this.timer = setInterval(() => {
        this.playIndex++;
        if (this.playIndex > 2) {
          this.playIndex = 1;
        }
      }, this.interval * 1000);
    },

    stopPlay(payload) {
      if (payload) {
        this.configShow = payload.configShow;
      }
      clearInterval(this.timer);
      this.timer = null;
    },
    getTopoId(string) {
      if (typeof string === "string") {
        return parseInt(string.split("-")[0]);
      }
      return 0;
    },
    getTopoIds() {
      settingService.get("liuzhuangmeikuang_widescreen_config").then((res) => {
        if (res.status === 200) {
          try {
            const form = JSON.parse(res.data);
            this.widescreenConfig = form;
            this.topo1 = this.getTopoId(form.topo1.id.at(-1));
            this.topo2 = this.getTopoId(form.topo2.id.at(-1));
            if (form.topo1.label) {
              this.topo1Label = form.topo1.label;
            }
            if (form.topo2.label) {
              this.topo2Label = form.topo2.label;
            }
          } catch (error) {

          }
        }
      });
    },
    mousemoveOnContainer() {
      this.stopPlay();
      clearTimeout(this.moveTimer);
      if (this.configShow) {
        return;
      }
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
