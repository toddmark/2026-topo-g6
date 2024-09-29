<template>
  <div class="operational_overview-container">
    <div class="operational_overview-wrapper" ref="overviewContainer">
      <div class="chart_wrapper" :style="'width:' + 560 * ratio + 'px; height:' + 360 * ratio + 'px;'">
        <div class="earth">
          近24小时运行概览
        </div>
        <hite-lottie :options="lottieOptions" class="ellipse"/>
        <div class="ball perf clickable" :style="'left:' + (-15 * ratio) + 'px; top: ' + 30 * ratio + 'px;'"
             @click="onClick('perf')">
          <p class="ball-sum">{{ form.perf }}</p>
          <span class="ball-label">
            性能告警
          </span>
        </div>
        <div class="ball offline clickable" :style="'left:' + (138 * ratio) + 'px; top: ' + (-26) * ratio + 'px;'"
             @click="onClick('offline')">
          <p class="ball-sum">{{ form.offline }}</p>
          <span class="ball-label">
            离线告警
          </span>
        </div>
        <div class="ball ip clickable" :style="'left:' + (10 * ratio) + 'px; top: ' + (185) * ratio + 'px;'"
             @click="onClick('ip')">
          <p class="ball-sum">{{ form.ip }}</p>
          <span class="ball-label">
            IP告警
          </span>
        </div>
        <div class="ball storm clickable" :style="'left:' + (315 * ratio) + 'px; top: ' + (-6) * ratio + 'px;'"
             @click="onClick('storm')">
          <p class="ball-sum">{{ form.storm }}</p>
          <span class="ball-label">
            网络风暴告警
          </span>
        </div>
        <div class="ball config clickable" :style="'left:' + (139 * ratio) + 'px; top: ' + (269) * ratio + 'px;'"
             @click="onClick('config')">
          <p class="ball-sum">{{ form.configRecentCount }}</p>
          <span class="ball-label">
            配置变更
          </span>
        </div>
        <div class="ball ringChange clickable" :style="'left:' + (452 * ratio) + 'px; top: ' + (77) * ratio + 'px;'"
             @click="onClick('ringChange')">
          <p class="ball-sum">{{ form.ringChange }}</p>
          <span class="ball-label">
            环网切换
          </span>
        </div>
        <div class="ball trap clickable" :style="'left:' + (311 * ratio) + 'px; top: ' + (284) * ratio + 'px;'"
             @click="onClick('trap')">
          <p class="ball-sum">{{ form.trap }}</p>
          <span class="ball-label">
            Trap告警
          </span>
        </div>
        <div class="ball syslog clickable" :style="'left:' + (468 * ratio) + 'px; top: ' + (222) * ratio + 'px;'"
             @click="onClick('syslog')">
          <p class="ball-sum">{{ form.syslog }}</p>
          <span class="ball-label">
            Syslog告警
          </span>
        </div>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency"
                 @beep="getData"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue";
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js"
import jsonData from "@/app/home/dashboard/widget/operational_overview/imgs/wd_run_overview_ellipse.json";
import moment from 'moment';

export default {
  name: "formChart",
  mixins: [onSizeChanged],
  components: {
    errNotice,
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      form: {
        offline: 0,
        storm: 0,
        configRecentCount: 0,
        ringChange: 0,
        ip: 0,
        trap: 0,
        syslog: 0,
        perf: 0
      },
      lottieOptions: {
        jsonData,
      },
      isBeeper: false,
      ratio: 1,
    }
  },
  created() {
    this.init()
  },
  mounted() {
    if (this.$refs.overviewContainer) {
      const offsetWidth = this.$refs.overviewContainer.offsetWidth
      const offsetHeight = this.$refs.overviewContainer.offsetHeight

      if (offsetWidth / offsetHeight <= 630 / 420) {
        this.ratio = offsetWidth / 630
      } else {
        this.ratio = offsetHeight / 420
      }
      if (this.ratio > 1.6) {
        this.ratio = 1.6
      }
    }
    this.$watchSizeChanged(this.$refs.overviewContainer, this.resetSize, 200);
  },
  methods: {
    init() {
      this.getData().then(() => {
        this.isBeeper = true
      })
    },
    getData() {
      return widgetService.queryWidgetByName.call(this, 'operational_overview', {
        config: this.settingData,
      }).then(res => {
        if (res.status == 200) {
          this.form = res.data[0]
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    isBusy(val) {
      this.$emit('isBusy', val)
    },
    resetSize() {
      const offsetWidth = this.$refs.overviewContainer.offsetWidth
      const offsetHeight = this.$refs.overviewContainer.offsetHeight

      if (offsetWidth / offsetHeight <= 630 / 420) {
        this.ratio = offsetWidth / 630
      } else {
        this.ratio = offsetHeight / 420
      }
      if (this.ratio > 1.6) {
        this.ratio = 1.6
      }
    },
    onClick(alarmType) {
      let now = new Date().getTime();
      let endTime = moment(now).format("YYYY-MM-DD HH:mm:ss");
      let startTime = moment(now - 24 * 3600 * 1000).format("YYYY-MM-DD HH:mm:ss");
      let params = {
        resourceId:-1,
        detectorId:-1
      };
      let query = {
        alarmType: alarmType,
      };
      let filters = [{
        column: "alarmTime",
        comparison: "BT",
        condition: "AND",
        params: startTime + "," + endTime,
        type: "Date"
      }];
      if (["perf", "storm", "trap", "syslog", "ip"].includes(alarmType)) {
        query.filters = JSON.stringify(filters);
        this.$toPage({
          name: 'alarmHistoryPage',
          params:params,
          query: query
        })
      } else if (alarmType === 'offline') {
        query.alarmType = "perf";
        filters.push({
          column: "indicatorName",
          comparison: "EQ",
          condition: "AND",
          params: "offOnline"
        });
        query.filters = JSON.stringify(filters);
        this.$toPage({
          name: 'alarmHistoryPage',
          params:params,
          query: query
        })
      } else if (alarmType === 'config') {
        delete query.alarmType;
        filters = [{
          column: "updatedTime",
          comparison: "BT",
          condition: "AND",
          params: startTime + "," + endTime,
          type: "Date",
        }];
        query.filters = JSON.stringify(filters);

        this.$toPage({
          name: 'configChangePage',
          query: query,
        })
      } else if (alarmType === 'ringChange') {
        delete query.alarmType;
        query.startTime = startTime;
        query.endTime = endTime;
        this.$toPage({
          name: 'ringChangePage',
          query: query,
        })
      }
    }
  },
};
</script>
<style lang="scss">
.operational_overview-container {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: auto;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  position: relative;

  .clickable {
    cursor: pointer;
  }

  .operational_overview-wrapper {
    padding-left: 50px;
    padding-right: 20px;
    padding-top: 30px;
    padding-bottom: 30px;
    width: 100%;
    height: 100%;
    min-height: 420px;
    min-width: 630px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .chart_wrapper {
    margin: 0 auto;
    position: relative;

    .earth {
      width: 260px;
      height: 260px;
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-145px, -50%);
      background: url('/static/images/wd_run_overview_earth.webp');
      font-weight: 700;
      font-size: 20px;
      color: #262626;
      line-height: 260px;
      text-align: center;
    }

    .ellipse {

    }

    .ball {
      width: 98px;
      height: 98px;
      position: absolute;
      background: url('/static/images/wd_run_overview_ball.svg');
      text-align: center;

      &.perf {

      }

      &.offline {

      }

      &.ip {

      }

      &.storm {

      }

      &.config {

      }

      &.trap {

      }

      &.ringChange {

      }

      &.syslog {

      }

      .ball-sum {
        font-weight: 400;
        font-size: 24px;
        color: #262626;
        height: 30px;
        line-height: 30px;
        margin-top: 22px;
      }

      .ball-label {
        font-weight: 400;
        font-size: 14px;
        color: #262626;
        height: 22px;
        line-height: 22px;
      }
    }
  }
}
</style>
