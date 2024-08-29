<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <table-chart ref="table" :settingData="settingData" :dashboardType="dashboardType" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>