<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <table-chart ref="table" v-if="settingData.showType === '1'" :settingData="settingData" @isBusy="isBusy"/>
      <bar-chart ref="barChart" v-else-if="settingData.showType === '2'" :settingData="settingData" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>