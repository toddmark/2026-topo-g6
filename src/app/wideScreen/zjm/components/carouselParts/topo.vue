<template>
  <div class="container" ref="containerWrapper" v-if="topologyId">
    <div class="topo-container">
      <MainTopo mode="widget" :topologyId="topologyId" />
    </div>
  </div>
</template>

<script>
import MainTopo from "@/app/monitor/topology/mainTopo/index.vue";
export default {
  name: "HportalTopo",

  props: {
    topologyId: Number,
  },

  components: {
    MainTopo,
  },
  data() {
    return {};
  },

  mounted() {},

  methods: {},
};
</script>

<style lang="scss" scoped>
.container {
  background-image: url("/static/images/custom/zjm/topobg.png");
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  .topo-container {
    margin: 0 auto;
    width: 1000px;
    height: 60vh;
  }
}
</style>
