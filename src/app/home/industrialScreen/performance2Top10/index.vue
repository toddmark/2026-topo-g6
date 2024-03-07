<template>
  <industrial-screen-base-panel :title="config.title" :tabs="tabs" :tab-change-seconds="999999" @applyTabChange="onApplyTabChange" ref="basePanel">
    <div class="data-chart" ref="dataChart">
    </div>
    <hite-beeper type="timer" :timeout="config.dataChangeSeconds" @beep="changeData"></hite-beeper>
  </industrial-screen-base-panel>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .data-chart{
    width: 100%;
    height: 100%;
  }

  ::v-deep {
    .echart-tooltip {
      width: 256px;
      height: 100px;
      background-color: rgba(255, 255, 255, 0.1) !important;
      border-radius: 8px 8px 8px 8px !important;
      color: #FFFFFF !important;
      border: 0 !important;
      white-space: break-spaces !important;
      font-size: 12px !important;
    }
  }

</style>
