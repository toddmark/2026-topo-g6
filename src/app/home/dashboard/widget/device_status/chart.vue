<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <scatter-chart ref="scatterChart" :settingData="settingData" @isBusy="isBusy"></scatter-chart>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>