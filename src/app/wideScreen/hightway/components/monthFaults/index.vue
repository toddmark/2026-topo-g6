<template>
  <div class="month-faults">
    <div class="month-faults-title">
      <img
        class="month-faults-title-icon"
        src="/static/images/industrialScreen/highway/title_icon.svg"
      />
      <div class="month-faults-title-text">{{ title }}</div>
    </div>
    <div class="month-faults-chart-container">
      <div class="month-faults-chart" ref="chart"></div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.month-faults {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .month-faults-title {
    display: flex;
    align-items: center;
    .month-faults-title-icon {
      width: 30px;
      height: 33px;
    }
    .month-faults-title-text {
      font-size: 20px;
      font-weight: bold;
      color: #ffffff;
      line-height: 28px;
    }
  }
  .month-faults-chart-container {
    flex: 1;
    margin-top: 6px;
    .month-faults-chart {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
