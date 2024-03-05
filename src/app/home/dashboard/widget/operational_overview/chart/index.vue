<template>
  <div class="operational_overview-container">
    <div class="chart_wrapper" :style="'width:' + 610 * ratio + 'px;'" ref="chartWrapper">
      <div class="chart-item chart-main" :style="'left: 50%; transform: translateX(-50%); top: 0; width:' + 323 * ratio + 'px; height:' + 391 * ratio + 'px;'">
        <svg-icon icon-class="wd_run_overview_main" style="width: 100%; height: 100%;"/>
        <span class="chart-statistic">
          <span class="chart-statistic-sum">{{ form.storm }}</span>
          <span class="chart-statistic-unit">/次</span>
        </span>
        <span class="chart-label" :style="'top:' + 168 * ratio + 'px;'">
          网络风暴告警
        </span>
      </div>
      <div class="chart-item chart-secondary" :style="'left: 0; top: ' + 166 * ratio + 'px; width:' + 160 * ratio + 'px; height:' + 194 * ratio + 'px;'">
        <svg-icon icon-class="wd_run_overview_secondary" style="width: 100%; height: 100%;"/>
        <span class="chart-statistic">
          <span class="chart-statistic-sum">{{ form.offline }}</span>
          <span class="chart-statistic-unit">/次</span>
        </span>
        <span class="chart-label" :style="'top:' + 58 * ratio + 'px;'">
          离线告警
        </span>
      </div>
      <div class="chart-item chart-secondary" :style="'right: 0; top: ' + 166 * ratio + 'px; width:' + 160 * ratio + 'px; height:' + 194 * ratio + 'px;'">
        <svg-icon icon-class="wd_run_overview_secondary" style="width: 100%; height: 100%;"/>
        <span class="chart-statistic">
          <span class="chart-statistic-sum">{{ form.ringChange }}</span>
          <span class="chart-statistic-unit">/次</span>
        </span>
        <span class="chart-label" :style="'top:' + 58 * ratio + 'px;'">
          环网切换
        </span>
      </div>
      <div class="chart-item chart-least" :style="'left: ' + 20 * ratio + 'px; top: ' + 280 * ratio + 'px; width:' + 133 * ratio + 'px; height:' + 161 * ratio + 'px;'">
        <svg-icon icon-class="wd_run_overview_least" style="width: 100%; height: 100%;"/>
        <span class="chart-statistic">
          <span class="chart-statistic-sum">{{ form.perf }}</span>
          <span class="chart-statistic-unit">/次</span>
        </span>
        <span class="chart-label" :style="'top:' + 52 * ratio + 'px;'">
          性能告警
        </span>
      </div>
      <div class="chart-item chart-least" :style="'right: ' + 20 * ratio + 'px; top: ' + 280 * ratio + 'px; width:' + 133 * ratio + 'px; height:' + 161 * ratio + 'px;'">
        <svg-icon icon-class="wd_run_overview_least" style="width: 100%; height: 100%;"/>
        <span class="chart-statistic">
          <span class="chart-statistic-sum">{{ form.syslog }}</span>
          <span class="chart-statistic-unit">/次</span>
        </span>
        <span class="chart-label" :style="'top:' + 52 * ratio + 'px;'">
          Syslog告警
        </span>
      </div>
      <div class="chart-item chart-least" :style="'left: ' + 128 * ratio + 'px; top: ' + 360 * ratio + 'px; width:' + 133 * ratio + 'px; height:' + 161 * ratio + 'px;'">
        <svg-icon icon-class="wd_run_overview_least" style="width: 100%; height: 100%;"/>
        <span class="chart-statistic">
          <span class="chart-statistic-sum">{{ form.ip }}</span>
          <span class="chart-statistic-unit">/次</span>
        </span>
        <span class="chart-label" :style="'top:' + 52 * ratio + 'px;'">
          IP告警
        </span>
      </div>
      <div class="chart-item chart-least" :style="'right: ' + 128 * ratio + 'px; top: ' + 360 * ratio + 'px; width:' + 133 * ratio + 'px; height:' + 161 * ratio + 'px;'">
        <svg-icon icon-class="wd_run_overview_least" style="width: 100%; height: 100%;"/>
        <span class="chart-statistic">
          <span class="chart-statistic-sum">{{ form.trap }}</span>
          <span class="chart-statistic-unit">/次</span>
        </span>
        <span class="chart-label" :style="'top:' + 52 * ratio + 'px;'">
          Trap告警
        </span>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaitTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
  import widgetService from '@/api/home/widget/widgetService.js';
  import errNotice from "@/app/home/components/err-notice/index.vue";
  import { debounce } from "lodash";

  export default {
    name: "formChart",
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
          ringChange: 0,
          ip: 0,
          trap: 0,
          syslog: 0,
          perf: 0
        },
        isBeeper: false,
        ratio: 1
      }
    },
    created() {
      this.init()
    },
    mounted() {
      const offsetHeight = this.$refs.chartWrapper.offsetHeight
      this.ratio = offsetHeight / 545
      this.watchSize()
    },
    methods: {
      init() {
        widgetService.queryWidgetByName.call(this, 'operational_overview', {
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      isBusy(val) {
        this.$emit('isBusy', val)
      },
      watchSize() {
        const resizeObserver = new ResizeObserver(items=> {
          items.forEach(() => {
            this.resetSize()
          })
        });
        this.$nextTick(() => {
          if (!this.$refs.chartWrapper) return;
          resizeObserver.observe(this.$refs.chartWrapper);
        })
      },
      resetSize: debounce(function () {
        const offsetHeight = this.$refs.chartWrapper.offsetHeight
        this.ratio = offsetHeight / 545
      }, 200),
    },
  };
</script>
<style lang="scss">
  .operational_overview-container {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    padding-left: 35px;
    padding-right: 35px;
    padding-top: 14px;
    padding-bottom: 25px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    .chart_wrapper {
      height: 100%;
      min-height: 410px;
      margin: 0 auto;
      position: relative;
      .chart-item {
        position: absolute;
        .chart-statistic {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          height: 40px;
          line-height: 40px;
          font-weight: 400;
          white-space: nowrap;
          .chart-statistic-sum {
            // display: inline-block;
            font-size: 32px;
            color: #262626;
            line-height: 40px;
          }
          .chart-statistic-unit {
            // display: inline-block;
            font-size: 14px;
            color: #000000;
            vertical-align: bottom;
          }
        }
        .chart-label {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          font-weight: 400;
          font-size: 14px;
          color: #262626;
          line-height: 22px;
          text-align: center;
          z-index: 99;
        }
      }
      .chart-main {
        .chart-statistic {
          top: 50px;
        }
      }
      .chart-secondary {
        .chart-statistic {
          top: -1px;
        }
      }
      .chart-least {
        .chart-statistic {
          top: -6px;
        }
      }
    }
  }
</style>
