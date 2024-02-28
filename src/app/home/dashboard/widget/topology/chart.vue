<template >
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <MainTopo mode="widget" :topologyId="topologyId" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script>
import MainTopo from "@/app/monitor/topology/mainTopo/index.vue";
import { debounce } from "lodash";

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
      busy: false,
      topologyId: "",
    };
  },

  created() {
    if(this.settingData.treeCheck.length > 0) {
      const treeCheck = this.settingData.treeCheck.at(-1);
      this.topologyId = treeCheck.split('-').at(0);
    }
  },
  mounted() {
    this.watchSize()
  },
  methods: {
    refreshChart() {
      this.showChart = false;
      this.$nextTick(() => {
        this.showChart = true;
      });
    },
    isBusy(val) {
      this.busy = val
      this.$emit('isBusy', val)
    },
    watchSize() {
      const resizeObserver = new ResizeObserver(items=> {
        items.forEach(() => {
          this.resetSize()
        })
      });
      this.$nextTick(() => {
        if (!this.$refs.widgetChart) return;
        resizeObserver.observe(this.$refs.widgetChart);
      })
    },
    resetSize: debounce(function () {
      this.refreshChart()
    }, 200),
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
