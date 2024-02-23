<template >
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <SubordinateTable :settingData="settingData" />
    </template>
  </div>
</template>

<script>
import SubordinateTable from "./table/subordinate_table.vue";

export default {
  name: "HportalChart",
  components: {
    SubordinateTable,
  },

  props: {
    settingData: { type: Object },
  },

  data() {
    return {
      showChart: true,
      busy: false,
      topologyId: "",
      resourceId: null,
    };
  },

  created() {
    if (this.settingData.treeCheck.length > 0) {
      const treeCheck = this.settingData.treeCheck.at(-1);
      this.topologyId = treeCheck.split("-").at(0);
    }
  },
  mounted() {},

  methods: {
    refreshChart() {
      this.showChart = false;
      this.$nextTick(() => {
        this.showChart = true;
      });
    },
    isBusy(val) {
      this.busy = val;
      this.$emit("isBusy", val);
    },
  },
};
</script>

<style lang="scss" scoped>
.widgetChart-container {
  position: relative;
  width: 100%;
  height: 100%;
  padding-left: 8px;
  padding-right: 8px;
  padding-top: 3px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
}
</style>
