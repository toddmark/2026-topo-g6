<template>
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <table-chart v-if="settingData.showType === '1'" :settingData="settingData"/>
      <bar-chart v-else-if="settingData.showType === '2'" :settingData="settingData"/>
      <horizon_bar-chart v-else-if="settingData.showType === '3'" :settingData="settingData"/>
      <pie-chart v-else-if="settingData.showType === '4'" :settingData="settingData"/>
      <line-chart v-else-if="settingData.showType === '5'" :settingData="settingData"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>