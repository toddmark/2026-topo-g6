<template>
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <bar-chart v-if="settingData.chartType === 'bar'" :settingData="settingData"/>
      <pie-chart v-if="settingData.chartType === 'pie'" :settingData="settingData"/>
      <line-chart v-if="settingData.chartType === 'line'" :settingData="settingData"/>
      <table-chart v-if="settingData.chartType === 'table'" :settingData="settingData"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>