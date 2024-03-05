<template>
  <industrial-screen-base-panel :title="config.title" :tabs="tabs" :tab-change-seconds="tabChangeSeconds" @applyTabChange="onApplyTabChange" ref="basePanel">
    <div class="data-chart" ref="dataChart">
    </div>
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
