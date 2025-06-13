<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <LeftMenuTree v-show="false" ref="leftTree" />
      <MainTopo
        mode="widget"
        :matching-theme-color="false"
        :topologyId="topologyId"
        :mountId="mountId"
        :getLeftTree="getLeftTree"
        @isBusy="isBusy"
      />
    </template>
  </div>
</template>

<script>
import LeftMenuTree from "@/app/monitor/topology/leftMenuTree/index.vue";
import MainTopo from "@/app/monitor/topology/mainTopo/index.vue";
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js"

export default {
  name: "HportalChart",
  mixins: [onSizeChanged],
  components: {
    LeftMenuTree,
    MainTopo,
  },
  props: {
    settingData: {type: Object},
  },

  data() {
    return {
      showChart: false,
      busy: false,
      topologyId: 0,
      mountId: '',
    };
  },

  created() {
    if (this.settingData.treeCheck.length > 0) {
      const treeCheck = this.settingData.treeCheck.at(-1);
      this.topologyId = Number(treeCheck.split('-').at(0));
      this.mountId = Number(treeCheck.split('-').at(0)) + '_' + this.randomName(4);
    }
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.widgetChart, this.refreshSize, 1000);
  },
  methods: {
    refreshChart() {
      this.showChart = false;
      this.$nextTick(() => {
        this.showChart = true;
      });
    },
    refreshSize() {
      this.refreshChart()
    },
    getLeftTree() {
      return this.$refs.leftTree;
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
  },
};
</script>

<style lang="scss" scoped>
.widgetChart-container {
  width: 100%;
  height: 100%;
  padding-left: 8px;
  padding-right: 8px;
  padding-top: 3px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
}
</style>
