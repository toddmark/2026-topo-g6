<template>
  <div class="industrial-screen-container-wrapper" ref="containerWrapper">
    <div
      class="industrial-screen-container"
      ref="container"
      :style="{
        width: '100%',
        height: containerHeight + 'px',
        'padding-left': containerMarginLeft + 'px',
        'padding-right': containerMarginLeft + 'px',
      }"
    >
      <div
        :class="['real-industrial-screen-container']"
        ref="realContainer"
        :style="{
          transform:
            'scaleX(' + containerScaleX + ') scaleY(' + containerScaleY + ')',
        }"
        v-if="config"
        :key="refreshKey"
      >
        <span class="industrial-screen-title" :data-text="config.title">{{
          config.title
        }}</span>
        <span class="industrial-screen-date">{{ date }}</span>

        <div class="industrial-screen-bottom-image"></div>
        <div class="industrial-screen-top-image2"></div>
        <div class="industrial-screen-title_bg"></div>

        <div class="alarm-count-container">
          <alarm-count key="runningCount" title="运行" :count="runningCount" />
          <alarm-count key="alarmCount" title="告警" :count="alarmCount" />
          <alarm-count key="faultCount" title="故障" :count="faultCount" />
        </div>

        <div class="map-container">
          <map-path />
        </div>

        <div class="device-use-rate-top8">
          <horizontal-bar
            title="设备利用率TOP8"
            :data="deviceUseRateTop8Data"
          />
        </div>
        <div class="device-load-top8">
          <horizontal-bar title="设备负载TOP8" :data="deviceLoadTop8Data" />
        </div>
        <div class="device-status">
          <three-bars title="各单位设备状态" :data="deviceStatusData" />
        </div>
        <div class="sampling-table-container">
          <sampling-table title="各单位设备状态" :data="samplingTableData" />
        </div>
        <div class="status-circle-container">
          <status-circle title="设备状态分布" :data="deviceCircleStatusData" />
        </div>
        <div class="fault-top5-container">
          <fault-top5 title="故障频发TOP5" :data="faultTop5Data" />
        </div>
        <div class="month-faults-container">
          <month-faults title="当月故障设备数" :data="monthFaultsData" />
        </div>
      </div>
    </div>
    <hite-beeper type="timer" :timeout="1" @beep="updateDate"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.industrial-screen-container-wrapper {
  width: 100%;
  height: 100%;
  background: #14243e;
}

.industrial-screen-container {
  background: linear-gradient(180deg, #0d0c1a 0%, #0c0c19 59%, #14243d 100%);
}

.real-industrial-screen-container {
  position: absolute;
  width: 1920px;
  height: 1080px;
  background: url("~static/images/industrialScreen/highway/bg.png")
    no-repeat;
  background-size: 100% auto;
  transform-origin: 0 0;

  .industrial-screen-title {
    position: absolute;
    left: 50%;
    margin-left: -252px;
    top: 25px;
    width: 504px;
    height: 44px;
    font-weight: 600;
    font-size: 36px;
    line-height: 44px;
    text-align: center;
    font-style: normal;
    text-transform: none;
    background: -webkit-gradient(linear, left top, left bottom, from(#ffffff), color-stop(65%, #dbf9ff), to(#48deff));
    background: linear-gradient(180deg, #ffffff 0%, #dbf9ff 65%, #48deff 100%);
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;

    &::before {
      content: attr(data-text);
      position: absolute;
      z-index: -1;
      text-shadow: 0 4px 4px rgba(0, 0, 0, 0.25),
        0 0 4px rgba(255, 255, 255, 0.48);
    }
  }

  .industrial-screen-date {
    position: absolute;
    left: 1518px;
    top: 33px;
    height: 22px;
    font-weight: 400;
    font-size: 14px;
    color: #ffffff;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    text-transform: none;
  }

  .alarm-count-container {
    position: absolute;
    z-index: 2;
    left: 50%;
    top: 140px;
    transform: translateX(-50%);
    width: 800px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .industrial-screen-top-image {
    position: absolute;
    width: 1920px;
    height: 120px;
    background-image: url("~static/images/industrialScreen/highway/title_bg.png");
  }

  .industrial-screen-top-image2 {
    position: absolute;
    width: 600px;
    height: 140px;
    left: 660px;
    background-image: url("~static/images/industrialScreen/highway/title_bg2.png");
  }

  .industrial-screen-bottom-image {
    position: absolute;
    width: 1920px;
    height: 500px;
    bottom: 0;
    background-image: url("~static/images/industrialScreen/highway/bottom_bg.png");
  }

  .industrial-screen-title_bg {
    position: absolute;
    width: 1920px;
    height: 120px;
    background-image: url("~static/images/industrialScreen/highway/title_bg.png");
  }

  .map-container {
    position: absolute;
    z-index: 1;
    top: 195px;
    left: 50%;
    transform: translateX(-50%);
    width: 1201px;
    height: 667px;
  }

  .device-use-rate-top8 {
    position: absolute;
    z-index: 2;
    left: 45px;
    top: 150px;
    width: 420px;
    height: 254px;
  }

  .device-load-top8 {
    position: absolute;
    z-index: 2;
    left: 45px;
    top: 424px;
    width: 420px;
    height: 254px;
  }

  .device-status {
    position: absolute;
    z-index: 2;
    left: 45px;
    top: 698px;
    width: 420px;
    height: 280px;
  }

  .sampling-table-container {
    position: absolute;
    z-index: 2;
    left: 50%;
    transform: translateX(-50%);
    width: 810px;
    height: 271px;
    bottom: 34px;
  }

  .status-circle-container {
    position: absolute;
    z-index: 2;
    right: 55px;
    top: 150px;
    width: 416px;
    height: 223px;
  }

  .fault-top5-container {
    position: absolute;
    z-index: 2;
    right: 55px;
    top: 413px;
    width: 416px;
    height: 236px;
  }

  .month-faults-container {
    position: absolute;
    z-index: 2;
    right: 55px;
    top: 698px;
    width: 416px;
    height: 278px;
  }
}
</style>
