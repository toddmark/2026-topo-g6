<template>
  <div class="three-bars">
    <div class="three-bars-title">
      <img
        class="three-bars-title-icon"
        src="/static/images/industrialScreen/highway/title_icon.svg"
      />
      <div class="three-bars-title-text">{{ title }}</div>
    </div>
    <div class="examples">
      <div class="example running">
        <div class="pot"></div>
        <div class="text">运行</div>
      </div>
      <div class="example fault">
        <div class="pot"></div>
        <div class="text">故障</div>
      </div>
      <div class="example maintenance">
        <div class="pot"></div>
        <div class="text">检修</div>
      </div>
    </div>
    <div class="three-bars-chart-container">
      <div class="three-bars-chart" ref="chart"></div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.three-bars {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  .three-bars-title {
    display: flex;
    align-items: center;
    .three-bars-title-icon {
      width: 30px;
      height: 33px;
    }
    .three-bars-title-text {
      font-size: 20px;
      font-weight: bold;
      color: #ffffff;
      line-height: 28px;
    }
  }
  .examples {
    display: flex;
    position: absolute;
    right: 0;
    top: 16px;
    .example {
      display: flex;
      align-items: center;
      margin-left: 16px;
      .pot {
        margin-right: 8px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: #ffffff;
      }
      .text {
        font-size: 14px;
        font-weight: 400;
        color: #ffffff;
        line-height: 22px;
      }
      &.running {
        .pot {
          background-color: #32e6eb;
        }
      }
      &.fault {
        .pot {
          background-color: #df4545;
        }
      }
      &.maintenance {
        .pot {
          background-color: #feb74c;
        }
      }
    }
  }
  .three-bars-chart-container {
    flex: 1;
    margin-top: 6px;
    .three-bars-chart {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
