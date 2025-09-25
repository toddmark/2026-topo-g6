<template>
  <div class="operational_overview-chart" ref="rootDom">
    <thales :settingData="settingData" @isBusy="isBusy" v-if="sysConfig === 'thales'"/>
    <normal :settingData="settingData" @isBusy="isBusy" v-else/>
  </div>
</template>
<script>
import normal from "./normal.vue"
import thales from "./thales.vue"


export default {
  name: "operationalOverviewChart",
  components: {
    normal,
    thales
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      sysConfig: ''
    }
  },
  created() {
    this.sysConfig = this.$$hiteConfig.global.config.sysConfig
  },
  mounted() {
  },
  methods: {
    isBusy(val) {
      this.$emit('isBusy', val)
    }
  },
};
</script>
<style lang="scss">
.operational_overview-chart {
  width: 100%;
  height: 100%;
}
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
      background: url('~static/images/widget/wd_run_overview_earth.webp');
      font-weight: 700;
      font-size: 20px;
      color: #262626;
      line-height: 260px;
      text-align: center;
    }

    .ellipse {

    }
    .inner-chart_wrapper {
      position: absolute;
      width: 0px;
      height: 0px;
      top: 50%;
      left: 50%;
    }

    .ball {
      width: 98px;
      height: 98px;
      position: absolute;
      background: url('~static/images/widget/wd_run_overview_ball.svg');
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
