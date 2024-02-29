<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <table-chart v-if="settingData.showType === '1'" :settingData="settingData" @isBusy="isBusy"/>
      <bar-chart v-else-if="settingData.showType === '2'" :settingData="settingData" @isBusy="isBusy"/>
      <horizon_bar-chart v-else-if="settingData.showType === '3'" :settingData="settingData" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>