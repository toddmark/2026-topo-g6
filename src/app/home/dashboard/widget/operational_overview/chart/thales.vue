<template>
  <div class="operational_overview-chart" ref="rootDom">
    <div class="operational_overview-container">
      <div class="operational_overview-wrapper" ref="overviewContainer">
        <div class="chart_wrapper" :style="'width:' + 572 * ratio + 'px; height:' + 440 * ratio + 'px;'">
          <div class="earth">
            近24小时运行概览
          </div>
          <hite-lottie :options="lottieOptions" class="ellipse"/>
          <div class="inner-chart_wrapper">
            <div class="ball perf clickable" :style="'right:' + (182 * ratio + 49 * (ratio - 1)) + 'px; bottom: ' + (68 * ratio + 49 * (ratio - 1)) + 'px;'"
                @click="onClick('perf')">
              <p class="ball-sum">{{ form.perf }}</p>
              <span class="ball-label">
                性能告警
              </span>
            </div>
            <div class="ball offline clickable" :style="'left:' + (-15 * ratio + 49 * (ratio - 1)) + 'px; bottom: ' + (107 * ratio + 49 * (ratio - 1)) + 'px;'"
                @click="onClick('offline')">
              <p class="ball-sum">{{ form.offline }}</p>
              <span class="ball-label">
                离线告警
              </span>
            </div>
            <div class="ball ringChange clickable" :style="'left:' + (190 * ratio + 49 * (ratio - 1)) + 'px; bottom: ' + (-10 * ratio + 49 * (ratio - 1)) + 'px;'"
                @click="onClick('ringChange')">
              <p class="ball-sum">{{ form.ringChange }}</p>
              <span class="ball-label">
                环网切换
              </span>
            </div>
            <div class="ball trap clickable" :style="'right:' + (96 * ratio + 49 * (ratio - 1)) + 'px; top: ' + (65 * ratio + 49 * (ratio - 1)) + 'px;'"
                @click="onClick('trap')">
              <p class="ball-sum">{{ form.trap }}</p>
              <span class="ball-label">
                Trap告警
              </span>
            </div>
            <div class="ball syslog clickable" :style="'left:' + (85 * ratio + 49 * (ratio - 1)) + 'px; top: ' + (103 * ratio + 49 * (ratio - 1)) + 'px;'"
                @click="onClick('syslog')">
              <p class="ball-sum">{{ form.syslog }}</p>
              <span class="ball-label">
                Syslog告警
              </span>
            </div>
          </div>
        </div>
      </div>
      <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency"
                  @beep="getData"></hite-beeper>
      <err-notice ref="errNotice"></err-notice>
    </div>
  </div>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue";
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js"
import jsonData from "@/app/home/dashboard/widget/operational_overview/imgs/wd_run_overview_ellipse.json";
import moment from 'moment';

export default {
  name: "thalesChart",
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
        ringChange: 0,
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

      if (offsetWidth / offsetHeight <= 572 / 440) {
        this.ratio = offsetWidth / 572
      } else {
        this.ratio = offsetHeight / 440
      }
      if (this.ratio > 1.6) {
        this.ratio = 1.6
      }
    }
    this.$watchSizeChanged(this.$refs.rootDom, this.resetSize, 200);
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
      if (offsetWidth / offsetHeight <= 572 / 440) {
        this.ratio = offsetWidth / 572
      } else {
        this.ratio = offsetHeight / 440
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
        resourceId:-1,
        detectorId:-1
      };
      let filters = [{
        column: "alarmTime",
        comparison: "BT",
        condition: "AND",
        params: startTime + "," + endTime,
        type: "Date"
      }];
      if (["perf", "trap", "syslog"].includes(alarmType)) {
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
