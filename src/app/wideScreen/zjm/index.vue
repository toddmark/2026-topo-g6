<template>
  <div class="carousel-container">
    <firstVue :class="playIndex === 1 ? 'active' : 'unActive'" />
    <secondVue :class="playIndex === 2 ? 'active' : 'unActive'" />
    <topoVue :topologyId="56" :class="playIndex === 3 ? 'active' : 'unActive'" />
    <topoVue :class="playIndex === 4 ? 'active' : 'unActive'" />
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
      playIndex: 3,
    };
  },

  beforeDestroy() {
    clearInterval(this.timer);
  },
  mounted() {
    // this.autoPlay();
  },

  methods: {
    autoPlay() {
      this.timer = setInterval(() => {
        this.playIndex++;
        if (this.playIndex > 3) {
          this.playIndex = 1;
        }
      }, this.interval * 1000);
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
