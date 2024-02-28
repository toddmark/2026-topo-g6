<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <bar-chart v-if="settingData.chartType === 'bar'" :settingData="settingData" @isBusy="isBusy"/>
      <pie-chart v-if="settingData.chartType === 'pie'" :settingData="settingData" @isBusy="isBusy"/>
      <line-chart v-if="settingData.chartType === 'line'" :settingData="settingData" @isBusy="isBusy"/>
      <table-chart v-if="settingData.chartType === 'table'" :settingData="settingData" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>