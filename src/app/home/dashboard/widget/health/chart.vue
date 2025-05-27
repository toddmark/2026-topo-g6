<template>
  <div class="container widgetChart-container">
    <div class="health-container" v-if="settingData.resourceId>0 && form.resultList">
      <div class="health-left">
        <div class="health-left-top">
          <el-tooltip v-if="form.fitnessStatus!=='normal' && form.resultList && form.resultList.length > 0" placement="right" :offset="70" :visible-arrow="false" popper-class="dashboard-health-left-top-tooltip">
            <div class="health-left-top-tooltip-anchor"></div>
            <template slot="content">
              <div v-for="item in form.resultList" style="margin-top: 2px; margin-bottom: 2px;" :key="item.column">
                <hite-row>
                  <hite-col :span="13" style="text-align: right!important;font-weight: 600!important;">
                    {{ item.columnDesc }}&nbsp;:&nbsp;&nbsp;
                  </hite-col>
                  <hite-col :span="11" style="text-align: left!important;font-weight: 400!important;">
                    <div class="health-progress-item-body" v-if="item.result && item.result.endsWith('%')">
                      <div class="progress-outer">
                        <div class="progress-inner" :class="{ alarmProgress: item.shot }" :style="{width: percentToNumber(item.result) + '%'}"></div>
                        <p class="percent">
                          <span class="percent-value">{{ percentToNumber(item.result) }}</span><span class="percent-symbol">%</span>
                        </p>
                      </div>
                    </div>
                    <span :style="'color:' + (item.shot? '#F84040': 'var(--basic-font-color);')" v-else>{{ formatResult(item.result) }}</span>
                  </hite-col>
                </hite-row>
              </div>
            </template>
          </el-tooltip>
          <hite-lottie :options="imageJson"/>
        </div>
        <div class="health-left-bottom">
          <div class="health-alarm" v-for="op in alarmList" :key="op.value">
            <div class="alarm-level-count">
              <turn-page class="alarm-level-count-turn-page" :value="form.alarmMap[op.value]" :color="op.color" :moreColor="__getAlarmLevelColorValue(op.value)"/>
            </div>
            <div class="alarm-level-label">
              <span>{{ op.label }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="health-right" :class="$$theme==='dark'?'dark':''">
        <div class="health-status-container" :class="$$theme==='dark'?'dark':''" v-for="item in fitnessStatusList" :key="item.value">
          <div class="health-status-icon" :style="{'background-color': getFitnessStatusColor(item.value)}"></div>
          <span class="health-status-label">{{ item.label }}</span>
          <span class="health-status-desc">{{ item.description }}</span>
        </div>
      </div>
    </div>
    <div class="health-container" v-else>
      <no-data :text="errorMsg" class="resource-empty"></no-data>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="refreshChart" ></hite-beeper>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss">
.dashboard-health-left-top-tooltip {
  font-size: 14px !important;
  color: var(--basic-font-color) !important;
  line-height: 24px !important;
  font-style: normal !important;
  text-transform: none !important;
  width: 280px !important;
  background: var(--basic-bg-color) !important;
  box-shadow: 0 0 16px 0 rgba(0, 0, 0, 0.16) !important;
  border-radius: 4px 4px 4px 4px !important;
  border: 1px solid var(--basic-border-color) !important;
  .health-progress-item-body {
    .progress-outer {
      position: relative;
      height: 22px;
      width: 100%;
      background: var(--memory-progress-outer-bg);
      border-radius: 4px 4px 4px 4px;
      overflow: hidden;
      .progress-inner {
        position: absolute;
        height: 22px;
        left: 0;
        top: 0;
        background: linear-gradient(270deg, #6FD665 0%, #44A83A 100%);
        &.alarmProgress {
          background: #F84040;
        }
        &::before {
          position: absolute;
          content: "";
          inset: 0;
          background-color: #ffffff;
          opacity: 0;
          animation-name: flow;
          animation-duration: 2.4s;
          animation-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
          animation-iteration-count: infinite;
        }
        @keyframes flow {
          0% {
            transform: translateX(-100%) scaleX(0);
            opacity: 0.1;
          }
          20% {
            transform: translateX(-100%) scaleX(0);
            opacity: 0.5;
          }
          to {
            transform: translateX(0) scaleX(1);
            opacity: 0;
          }
        }
      }

      .percent {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        line-height: 22px;
        text-align: center;
        >span {
          display: inline-block;
        }
        .percent-value {
          height: 100%;
          line-height: 22px;
          font-size: 14px;
          color: var(--basic-font-color);
        }
        .percent-symbol {
          font-size: 14px;
          color: var(--basic-font-color);
          vertical-align: baseline;
        }
      }
    }
  }
}
</style>

<style lang="scss" scoped>
.health-container {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
  overflow: auto;

  .health-left {
    display: flex;
    height: 330px;
    width: 100%;
    flex-direction: column;

    .health-left-top {
      position: relative;
      display: flex;
      flex-grow: 1;
      min-width: 362px;
      height: 230px;
      margin: 6px 4px 6px 4px;

      .health-left-top-tooltip-anchor {
        position: absolute;
        width: 130px;
        height: 140px;
        left: 50%;
        transform: translateX(-50%);
        top: 5px;
        z-index: 10;
      }

    }

    .health-left-bottom {
      display: flex;
      justify-content: space-around;
      height: 62px;
      margin: 4px 0;

      .turn-page-wrapper {
        max-width: 44px;
        min-width: 44px;
      }

      .health-alarm {
        flex: 1;
        margin-left: 4px;
        margin-right: 4px;
        .alarm-level-count {
          .alarm-level-count-turn-page {
            margin: 0 auto;
          }
        }
        .alarm-level-label {
          height: 22px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          line-height: 22px;
          margin-top: 2px;
          display: inline-block;
          width: 100%;
          text-align: center;
          span {
            display: inline-block;
            width: 100%;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
        }
      }
    }
  }

  .health-right.dark {
    background-image: linear-gradient(
        180deg,
        rgba(71, 112, 151, 1) 0,
        rgba(81, 127, 169, 0.88) 15.050396%,
        rgba(98, 118, 137, 1) 100%
    );
  }
  .health-right {
    display: flex;
    flex-direction: column;
    min-width: 269px;
    height: 322px;
    margin: 4px;
    background-image: linear-gradient(
        180deg,
        rgba(165, 211, 255, 1) 0,
        rgba(225, 241, 255, 0.88) 15.050396%,
        rgba(237, 246, 255, 1) 100%
    );
    border-radius: 5px 4px 5px 4px;

    .health-status-container.dark{
      box-shadow: 0 2px 2px 0 rgba(16, 40, 67, 0.25);
      background-image: linear-gradient(
          180deg,
          rgba(255, 255, 255, 1) 0,
          rgba(255, 255, 255, 0.81) 32.249272%,
          rgba(255, 255, 255, 0.5) 100%
      );
      border: 1px solid rgba(255, 255, 255, 0.48);
    }

    .health-status-container {
      display: flex;
      flex-direction: row;

      box-shadow: 0 2px 2px 0 rgba(140, 193, 255, 0.25);
      background-image: linear-gradient(
          180deg,
          rgba(255, 255, 255, 1) 0,
          rgba(255, 255, 255, 0.81) 32.249272%,
          rgba(255, 255, 255, 0.5) 100%
      );
      border: 1px solid rgba(255, 255, 255, 1);

      border-radius: 4px;
      width: 253px;
      margin: 5px 0 0 8px;

      .health-status-icon {
        display: flex;
        border-radius: 50%;
        width: 8px;
        height: 8px;
        margin: 15px 0 0 9px;
      }

      .health-status-label {
        color: #262626;
        display: flex;
        width: 30px;
        height: 22px;
        font-size: 14px;
        line-height: 22px;
        text-align: left;
        margin: 8px 0 8px 4px;
      }

      .health-status-desc {
        color: #262626;
        display: flex;
        width: 168px;
        font-size: 14px;
        line-height: 22px;
        text-align: left;
        margin: 8px 8px 8px 8px;
      }
    }
  }

  .resource-empty{
    width: 100%;
    text-align: center;
  }
}
</style>
