<template>
  <div class="horizontal-bar">
    <div class="horizontal-bar-title">
      <img
        class="horizontal-bar-title-icon"
        src="/static/images/industrialScreen/highway/title_icon.svg"
      />
      <div class="horizontal-bar-title-text">{{ title }}</div>
    </div>
    <div class="horizontal-bar-chart-container">
      <div class="horizontal-bar-chart" ref="chart"></div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.horizontal-bar {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .horizontal-bar-title {
    display: flex;
    align-items: center;
    .horizontal-bar-title-icon {
      width: 30px;
      height: 33px;
    }
    .horizontal-bar-title-text {
      font-size: 20px;
      font-weight: bold;
      color: #ffffff;
      line-height: 28px;
    }
  }
  .horizontal-bar-chart-container {
    flex: 1;
    margin-top: 24px;
    .horizontal-bar-chart {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
