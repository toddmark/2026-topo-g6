<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <table-chart ref="table" :settingData="settingData" @isBusy="isBusy" :dashboardMetaId="dashboardMetaId"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>