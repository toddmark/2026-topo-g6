<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <SubordinateTable :settingData="settingData"/>
    </template>
  </div>
</template>

<script>
import SubordinateTable from "./table/subordinate_table.vue";
import {debounce} from "lodash";

export default {
  name: "HportalChart",
  components: {
    SubordinateTable,
  },

  props: {
    settingData: {type: Object},
    params: {
      type: Object,
      default: null
    }
  },

  data() {
    return {
      showChart: true,
      busy: false,
      topologyId: "",
      resourceId: null,
      resizeObserver: null
    };
  },

  created() {
    if (this.params != null && this.params != '') {
      if (this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = this.params.resourceId
      }
    }
  },
  mounted() {
    this.watchSize()
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  },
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
    watchSize() {
      if (!this.resizeObserver) {
        this.resizeObserver = new ResizeObserver(items => {
          items.forEach(() => {
            this.resetSize()
          })
        });
        this.$nextTick(() => {
          this.resizeObserver.observe(this.$refs.widgetChart);
        })
      }
    },
    resetSize: debounce(function () {
      this.refreshChart()
    }, 200),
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
