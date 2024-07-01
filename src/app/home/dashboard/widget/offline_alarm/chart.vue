<template>
  <div class="container widgetChart-container" ref="widgetChart">
    <template v-if="showChart">
      <list-chart ref="listChart" :settingData="settingData" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>