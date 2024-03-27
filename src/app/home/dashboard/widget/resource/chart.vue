<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <bar-chart ref="barChart" v-if="settingData.chartType === 'bar'" :settingData="settingData" @isBusy="isBusy"/>
      <pie-chart ref="pieChart" v-if="settingData.chartType === 'pie'" :settingData="settingData" @isBusy="isBusy"/>
      <line-chart ref="lineChart" v-if="settingData.chartType === 'line'" :settingData="settingData" @isBusy="isBusy"/>
      <table-chart ref="table" v-if="settingData.chartType === 'table'" :settingData="settingData" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>