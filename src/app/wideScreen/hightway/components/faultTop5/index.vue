<template>
  <div class="fault-top5">
    <div class="fault-top5-title">
      <img
        class="fault-top5-title-icon"
        src="/static/images/industrialScreen/highway/title_icon.svg"
      />
      <div class="fault-top5-title-text">{{ title }}</div>
    </div>
    <div class="fault-top5-content">
      <div
        class="item"
        :class="`item${index + 1}`"
        v-for="(item, index) in list"
        :key="item.label"
      >
        <div class="no">{{ `NO.${index + 1}` }}</div>
        <div class="label">{{ item.label }}</div>
        <div class="value">故障数：{{ item.value }}</div>
        <div class="progress-container">
          <hite-progress
            :percentage="item.progressValue"
            :stroke-width="4"
            :show-text="false"
            stroke-linecap="square"
            define-back-color="transparent"
          ></hite-progress>
        </div>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.fault-top5 {
  color: #ffffff;
}
.fault-top5-title {
  display: flex;
  align-items: center;
  .fault-top5-title-icon {
    width: 30px;
    height: 33px;
  }
  .fault-top5-title-text {
    font-size: 20px;
    font-weight: bold;
    color: #ffffff;
    line-height: 28px;
  }
}
.fault-top5-content {
  margin-left: 27px;
  margin-top: 18px;
  .item {
    font-size: 14px;
    height: 29px;
    margin-top: 10px;
    background-image: url("~static/images/industrialScreen/highway/fault_top5_bg.svg");
    background-size: 100% 100%;
    display: flex;
    align-items: center;
    &:first-child {
      margin-top: 0;
    }

    .no,
    .label,
    .value {
      line-height: 22px;
    }

    &.item1 {
      .no {
        color: #fc3333;
      }
    }

    &.item2 {
      .no {
        color: #ffde6b;
      }
    }

    &.item3 {
      .no {
        color: #6bd3ff;
      }
    }

    .label {
      margin-left: 50px;
    }

    .value {
      margin-left: 13px;
    }

    .progress-container {
      margin-left: 4px;
      flex: 1;
    }
  }
}

::v-deep {
  .hite-progress {
    .el-progress-bar {
      .el-progress-bar__outer {
        height: 6px !important;
        border: none;
        border-radius: 0;
        .el-progress-bar__inner {
          height: 6px;
          border-radius: 0;
          background: linear-gradient(
            270deg,
            #4cffff 0%,
            rgba(17, 204, 215, 0.96) 8%,
            rgba(9, 119, 199, 0.69) 59%,
            rgba(9, 119, 199, 0) 100%
          );

          &::after {
            content: "";
            position: absolute;
            right: 1px;
            width: 1px;
            height: 6px;
            background-color: #000000;
          }
        }
      }
    }
  }
}
</style>
