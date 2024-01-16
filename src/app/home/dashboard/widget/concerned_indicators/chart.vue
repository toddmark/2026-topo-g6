<template>
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <table-chart :settingData="settingData" :dashboardType="dashboardType" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>