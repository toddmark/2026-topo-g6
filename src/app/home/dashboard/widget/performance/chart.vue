<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <line-chart ref="lineChart" :settingData="settingData" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>