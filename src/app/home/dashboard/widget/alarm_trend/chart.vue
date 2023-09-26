<template>
  <div class="container widgetChart-container">
    <template v-if="showChart">
      <line-chart :settingData="settingData"/>
    </template>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
</style>