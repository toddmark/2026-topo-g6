<template>
  <div class="historyChart-container">
    <div ref="chart" style="width: 100%; height: 100%"></div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.historyChart-container {
  width: 900px;
  height: 390px;
  padding-left: 8px;
  padding-right: 8px;
  padding-top: 8px;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
}
</style>
