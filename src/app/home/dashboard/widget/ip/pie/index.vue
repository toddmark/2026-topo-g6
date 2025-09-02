<template>
  <div class="pieChart-container">
    <div ref="chart" style="width: 100%; height: 100%"></div>
    <no-data v-show="isBeeper && showNoData"></no-data>
    <hite-beeper
      v-if="isBeeper && this.settingData.frequency != -1"
      type="timer"
      :timeout="this.settingData.frequency"
      @beep="init"
    ></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
import * as echarts from "echarts";
import widgetService from "@/api/home/widget/widgetService.js";
import errNotice from "@/app/home/components/err-notice/index.vue";
import noData from "@/app/home/components/no-data";
import onThemeChanged from "@/app/home/mixins/onThemeChanged.js";
import { getArray, getNumber } from "@/utils/index";
import { getOptions } from "./utils/index.js";

export default {
  name: "pieChart",
  mixins: [onThemeChanged],
  components: {
    errNotice,
    noData,
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      myChart: null,
      form: null,
      options: null,
      isBeeper: false,
      showNoData: false,
    };
  },
  mounted() {
    this.init();
  },
  beforeDestroy() {
    if (this.myChart) {
      this.myChart.dispose();
      this.myChart = null;
    }
  },
  methods: {
    init() {
      const { excludeListArray, includeListArray } = this.settingData;
      const reqData = { excludeListArray, includeListArray };
      widgetService.queryWidgetByName
        .call(this, "ip", reqData)
        .then((res) => {
          if (res.status == 200) {
            this.form = getArray(res.data);
            if (!this.$refs.chart) {
              return;
            }
            if (this.form.length == 0) {
              if (this.myChart) {
                this.myChart.dispose();
                this.myChart = null;
              }
              this.showNoData = true;
              return;
            }

            this.showNoData = false;
            if (this.myChart == null || this.myChart.isDisposed()) {
              this.myChart = echarts.init(this.$refs.chart, "hiteTheme");
            }

            const countData = this.form[0];
            const countKeys = ["offlineCount", "onlineCount", "unknownCount"];
            const sum = countKeys.reduce((pre, cur) => {
              return pre + getNumber(countData[cur]);
            }, 0);

            const { settingData, $$theme: theme } = this;
            this.options = getOptions({ settingData, countData, theme, sum });
            this.myChart.setOption(this.options, true);
            this.isBeeper = true;
          } else {
            this.$refs.errNotice.open(res.message);
          }
        });
    },
    refreshSize() {
      this.myChart && this.myChart.resize();
    },
  },
};
</script>

<style lang="scss" scoped>
.pieChart-container {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;
}
</style>
