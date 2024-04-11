<template>
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <run-chart :settingData="settingData" @isBusy="isBusy"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
.widgetChart-container {
    user-select: none;
}
</style>
