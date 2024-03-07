<template>
  <industrial-screen-base-panel :title="config.title" ref="basePanel">
    <div class="data-chart" ref="dataChart">
    </div>
    <hite-beeper type="timer" :timeout="config.dataRefreshSeconds" @beep="loadData"></hite-beeper>
  </industrial-screen-base-panel>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .data-chart{
    width: 100%;
    height: 100%;
  }
</style>
