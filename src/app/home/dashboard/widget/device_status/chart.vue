<template>
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <scatter-chart :settingData="settingData" @isBusy="isBusy"></scatter-chart>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>