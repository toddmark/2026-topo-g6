<template >
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <MainTopo mode="widget" :topologyId="topologyId" />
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
  props: {
    settingData: { type: Object },
  },

  data() {
    return {
      showChart: true,
      topologyId: "",
    };
  },

  created() {
    if(this.settingData.treeCheck.length > 0) {
      const treeCheck = this.settingData.treeCheck[0];
      this.topologyId = treeCheck.split('-').at(0);
    }
  },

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
