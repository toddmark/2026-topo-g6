<template >
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <MainTopo mode="widget" />
    </template>
  </div>
</template>

<script>
import MainTopo from "@/app/monitor/topology/mainTopo/index.vue";
export default {
  name: "HportalChart",
  components: {
    MainTopo,
  },

  data() {
    return {
      showChart: true,
    };
  },

  mounted() {},

  methods: {
    refreshChart() {
      this.showChart = false;
      this.$nextTick(() => {
        this.showChart = true;
      });
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
