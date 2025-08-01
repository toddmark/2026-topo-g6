<template>
  <div class="status-circle">
    <div class="horizontal-bar-title">
      <img
        class="horizontal-bar-title-icon"
        src="/static/images/industrialScreen/highway/title_icon.svg"
      />
      <div class="horizontal-bar-title-text">{{ title }}</div>
    </div>
    <div class="status-circle-chart-content">
      <div class="status-circle-chart-container">
        <div class="status-circle-chart" ref="chart"></div>
        <div class="data-total-container">
          <hite-lottie :options="imageJson" class="data-total-image" />
          <div class="data-total-text">
            <span class="data-total">{{ total }}</span>
            <span class="data-total-label">总数</span>
          </div>
        </div>
      </div>
      <div class="data-list">
        <div
          class="data-list-item"
          v-for="(item, index) in data"
          :key="item.label1"
          :style="{
            'background-color':
              index % 2 === 0
                ? 'rgba(172, 223, 245, 0.1)'
                : 'rgba(172, 223, 245, 0)',
          }"
        >
          <div
            class="data-list-item-icon"
            :style="{ 'background-color': item.color }"
          ></div>
          <span class="data-list-item-label1">{{ item.label1 }}</span>
          <span class="data-list-item-label2">{{ item.label2 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.status-circle {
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
  .status-circle-chart-content {
    flex: 1;
    margin-top: 30px;
    margin-left: 36px;
    display: flex;
    align-items: center;
    .status-circle-chart-container {
      width: 166px;
      height: 166px;
      position: relative;
      .status-circle-chart {
        width: 100%;
        height: 100%;
      }
      .data-total-container {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 108px;
        height: 108px;
        .data-total-image {
          width: 50px;
          height: 50px;
        }
        .data-total {
          font-size: 24px;
          font-weight: bold;
          color: #ffffff;
          line-height: 28px;
        }
        .data-total-label {
          font-size: 14px;
          font-weight: 400;
          color: #ffffff;
          line-height: 22px;
        }
      }
      .data-total-text {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        .data-total {
          font-size: 20px;
          font-weight: bold;
          color: #ffffff;
          line-height: 28px;
        }
        .data-total-label {
          font-size: 14px;
          font-weight: 400;
          color: #ffffff;
          line-height: 22px;
        }
      }
    }
    .data-list {
      flex: 1;
      margin-left: 20px;
      .data-list-item {
        width: 100%;
        height: 32px;
        display: flex;
        flex-direction: row;
        padding: 5px 5px 5px 19px;

        .data-list-item-icon {
          border-radius: 50%;
          width: 8px;
          height: 8px;
          margin-top: 7px;
        }
        .data-list-item-label1 {
          height: 22px;
          overflow-wrap: break-word;
          color: rgba(255, 255, 255, 1);
          font-size: 14px;
          font-weight: normal;
          text-align: left;
          white-space: nowrap;
          line-height: 22px;
          margin-left: 8px;
        }
        .data-list-item-label2 {
          width: 46px;
          height: 22px;
          overflow-wrap: break-word;
          color: rgba(255, 255, 255, 1);
          font-size: 14px;
          font-weight: normal;
          text-align: left;
          white-space: nowrap;
          line-height: 22px;
          margin-left: 28px;
        }
      }
    }
  }
}
</style>
