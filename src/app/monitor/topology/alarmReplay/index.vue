<template>
  <div class="alarm-replay">
    <div class="play-control">
      <div class="play-control-header">
        <div class="play-control-item">
          <label>时间范围</label>
          <div class="item-content time-range">
            <el-date-picker
              v-model="form.timeRange"
              @change="timeRangeChange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd HH:mm:ss"
              :picker-options="pickerOptions"
            >
            </el-date-picker>
          </div>
        </div>
        <!-- <div class="play-control-item">
          <label>播放频率</label>
          <div class="item-content play-interval">
            <hite-select
              v-model="interval"
              placeholder="请选择"
              :options="options"
            >
            </hite-select>
          </div>
        </div> -->
        <div class="play-control-item">
          <label>告警类型</label>
          <div class="item-content">
            <hite-checkbox-group class="check-list" v-model="alarmType" :disabled="!!form.timeRange">
              <el-checkbox
                v-for="(item, index) in alarmTypeOptions"
                :label="item.value"
                :key="item.value"
                >{{ item.label }}</el-checkbox
              >
            </hite-checkbox-group>
          </div>
        </div>
        <div class="play-control-item">
          <label>告警等级</label>
          <div class="item-content">
            <hite-checkbox-group class="check-list" v-model="alarmLevel" :disabled="!!form.timeRange">
              <el-checkbox
                v-for="(item, index) in Object.keys(
                  alarmLevelOptions
                ).reverse()"
                :label="Number(alarmLevelOptions[item].level)"
                :key="alarmLevelOptions[item].label"
              >
                {{ alarmLevelOptions[item].label }}
              </el-checkbox>
            </hite-checkbox-group>
          </div>
        </div>
        <div class="play-control-item">
          <label>播放控制</label>
          <div class="item-content item-content-btns">
            <el-tooltip
              class="item"
              effect="dark"
              content="上一次"
              placement="top"
            >
              <hite-button
                icon="&#xe6d1;"
                circle
                class="replay-btn"
                :disabled="
                  !form.timeRange || form.timeRange[0] === form.timeRange[1]
                "
                @click.stop="changeOperate('pre')"
              >
              </hite-button>
            </el-tooltip>
            <el-tooltip
              v-if="play"
              class="item"
              effect="dark"
              content="暂停"
              placement="top"
            >
              <hite-button
                icon="&#xe6d4;"
                circle
                class="replay-btn"
                @click="clearAlarmPlayNextTimer"
              >
              </hite-button>
            </el-tooltip>
            <el-tooltip
              v-else
              class="item"
              effect="dark"
              content="播放"
              placement="top"
            >
              <hite-button
                icon="&#xe6d3;"
                circle
                class="replay-btn"
                :disabled="
                  !form.timeRange|| form.timeRange[0] === form.timeRange[1]
                "
                @click="alarmPlayNext"
              >
              </hite-button>
            </el-tooltip>
            <el-tooltip
              class="item"
              effect="dark"
              content="下一次"
              placement="top"
            >
              <hite-button
                icon="&#xe6d2;"
                circle
                class="replay-btn"
                :disabled="
                  !form.timeRange || form.timeRange[0] === form.timeRange[1]
                "
                @click="changeOperate('next')"
              >
              </hite-button>
            </el-tooltip>
          </div>
        </div>
      </div>
      <!-- <div class="play-control-footer">
        <div class="play-control-item">
          <el-slider class="slider" v-model="slider" :disabled="!form.timeRange" :show-tooltip="false"
            :min="form.timeRange ? +new Date(form.timeRange[0]) : 0"
            :max="form.timeRange ? +new Date(form.timeRange[1]) : 1" :marks="marks" @change="sliderChange"></el-slider>
        </div>
      </div> -->
    </div>
    <div v-if="form.timeRange && form.timeRange[0]" class="time-scan-container" ref="timeScan">
      <div :style="timeScanStyle" class="time-scan">
        <TimeRangeSlider
          ref="timeRangeSlider"
          :initialStart="0"
          :initialEnd="0"
          :totalTime="timeLineTotalTime"
          :timeRange="form.timeRange"
          :alarmList="alarmList"
          :interval="interval"
          :currentTime="currentTime"
          :container="$refs.timeScan"
          @range-change="rangeChange"
        />
      </div>
    </div>
    <div class="alarm-container">
      <div ref="topoContainer" class="graph-container" id="mountNode"></div>
      <div class="right-table-container">
        <alarm-timeline :list="pageCopy" @alarmClick="alarmClick"/>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.alarm-replay {
  height: 100%;
  display: flex;
  flex-direction: column;

  .graph-container {
    // width: calc(100% - 600px);
    // height: calc(100vh - 120px);
    height: 100%;
    flex: 1;
  }

  .play-control {
    padding: 10px 118px 20px 30px;
    border-bottom: 1px solid var(--basic-border-color);

    .replay-btn {
      line-height: 22px;

      ::v-deep i {
        display: inline-block;
        font-size: 14px !important;
        line-height: 22px;
        height: 22px !important;
        width: 22px !important;
      }

      border-color: var(--basic-border-color);
      padding: 0;

      &:hover {
        scale: 1.2;
        transition: all 0.2s;
      }
    }

    .slider {
      padding-left: 150px;
      padding-right: 150px;
      margin: 0 auto;

      ::v-deep .el-slider__runway {
        .el-slider__stop {
          background: transparent;
        }

        .el-slider__marks {
          .el-slider__marks-text {
            white-space: nowrap;

            &:first-of-type {
              margin-top: 0;
              top: 50%;
              transform: translate(-150px, -50%);
            }

            &:last-of-type {
              margin-top: 0;
              top: 50%;
              transform: translate(10px, -50%);
            }
          }
        }
      }
    }

    .play-control-header {
      display: flex;

      .play-control-item {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        font-size: 14px;
        height: 32px;
        line-height: 32px;

        > label {
          font-weight: 400;
          color: var(--basic-font-color);
          margin-right: 8px;
          width: 56px;
        }

        .item-content {
          flex: 1;
          min-width: 100px;

          &.item-content-btns {
            width: 102px;
          }
        }
        .time-range {
          width: 390px;
        }
        .play-interval {
          width: 100px;
        }

        &:nth-child(n + 2) {
          margin-left: 30px;
        }
      }
    }

    .play-control-footer {
    }

    .check-list {
      position: relative;
      top: 2px;
      ::v-deep {
        .el-checkbox {
          margin-right: 6px;
        }
      }
    }
  }

  .right-table-container {
    width: 630px;
    height: 100%;
    background: var(--basic-bg-color);
    display: flex;
    flex-direction: column;
    border-left: 1px solid var(--basic-border-color);
  }

  .alarm-play-table {
    flex: 1;
    overflow: hidden;
  }

  .time {
    padding-left: 20px;
    padding-right: 20px;
    font-size: 12px;
    color: #666;
    display: flex;
    justify-content: space-between;
  }

  .alarm-container {
    flex: 1;
    overflow: hidden;
    display: flex;
    padding-right: 4px;
  }

  .ip-table-pagination {
    height: 41px;
    padding-top: 1px;
    padding: 0px 16px;
    display: -webkit-box;
    display: -ms-flexbox;
    display: flex;
    -webkit-box-align: center;
    -ms-flex-align: center;
    align-items: center;
    -webkit-box-pack: end;
    -ms-flex-pack: end;
    justify-content: flex-end;
  }
  .time-scan-container {
    width: 100%;
    overflow: auto;
  }
  .time-scan {
    // min-width: 100%;
  }
}
</style>
