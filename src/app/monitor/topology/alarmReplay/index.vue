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
              :disabled="playing"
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
        <div class="panel-divider">
          <el-divider direction="vertical"></el-divider>
        </div>

        <div class="play-control-item">
          <label>告警类型</label>
          <div class="item-content">
            <hite-checkbox-group class="check-list" v-model="alarmType" :disabled="playing" @change="formChange = true">
              <el-checkbox
                v-for="(item, index) in alarmTypeOptions"
                :label="item.value"
                :key="item.value"
                >{{ item.label }}</el-checkbox
              >
            </hite-checkbox-group>
          </div>
        </div>

        <div class="panel-divider">
          <el-divider direction="vertical"></el-divider>
        </div>

        <div class="play-control-item">
          <label>告警等级</label>
          <div class="item-content">
            <hite-checkbox-group class="check-list" v-model="alarmLevel" :disabled="playing" @change="formChange = true">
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

        <div class="panel-divider">
          <el-divider direction="vertical"></el-divider>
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
                @click.stop="playPrevious"
              >
              </hite-button>
            </el-tooltip>
            <el-tooltip
              v-if="playing"
              class="item"
              effect="dark"
              content="暂停"
              placement="top"
            >
              <hite-button
                icon="&#xe6d4;"
                circle
                class="replay-btn"
                @click="pause"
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
                @click="play"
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
                @click="playNext"
              >
              </hite-button>
            </el-tooltip>
          </div>
        </div>
        <div class="play-control-item">
          <div class="tips">
            <div class="title">提示</div>
            <div class="content">
              <div class="new-alarm">
                <div class="create-example-icon"></div>
                产生新告警
              </div>
              <div class="recover-alarm">
                <div class="recover-example-icon"></div>
                产生告警恢复
              </div>
            </div>
            <el-popover placement="bottom-start">
              <div class="alarm-replay-tip-main">
                <ul>
                  <li>开启播放后，会依次播放关键时间节点(产生新告警、产生告警恢复)的拓扑图变化，自动跳过没有变化的时间段。也可以手动拖动进度条到任意时间点查看拓扑图情况</li>
                  <li>时间轴上的刻度颜色代表当前时间点的最高异常等级的颜色</li>
                </ul>
                <div class="pic">
                  <img v-if="$$theme === 'dark'" src="/static/images/topo/alarm_repaly_tip_dark.png" />
                  <img v-else src="/static/images/topo/alarm_repaly_tip_light.png" />
                </div>
              </div>
              <div slot="reference" class="icon-container">
                <hite-svg-theme icon="#icon-a-ziyuan1" />
              </div>
            </el-popover>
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
    <div v-if="repaintTimeline" class="time-scan-container" ref="timeScan">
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
    padding: 10px;
    border-bottom: 1px solid var(--basic-border-color);

    .replay-btn {
      margin-left: 1px;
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
      // for 1024 768
      overflow-y: hidden;
      overflow-x: auto;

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
          margin-left: 10px;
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

  .tips {
    display: flex;
    white-space: nowrap;
    align-items: center;
    color: var(--basic-font-color);
    .icon-container {
      width: 26px;
      height: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .content {
      display: flex;
      margin-left: 4px;
      align-items: center;
    }
    .new-alarm {
      display: flex;
      align-items: center;
    }
    .recover-alarm {
      display: flex;
      align-items: center;
      margin-left: 8px;
    }
    .create-example-icon {
      width: 0;
      height: 0;
      /* Downward equilateral triangle, side = 10px, height ~= 8.66px */
      border-width: 10px 6px 0 6px;
      border-style: solid;
      border-color: #F84040 transparent  transparent transparent;
      margin-right: 2px;
    }
    .recover-example-icon {
      width: 0;
      height: 0;
      /* Upward equilateral triangle, side = 10px, height ~= 8.66px */
      border-width: 0 6px 10px 6px;
      border-style: solid;
      border-color: transparent transparent #4caf39 transparent;
      margin-right: 2px;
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
  @media screen and (max-width: 1024px) {
    .time-scan-container {
      zoom: 1.33;
    }
  }
  .time-scan {
    // min-width: 100%;
  }
  .panel-divider {
    position: relative;
    top: 5px;
    left: 5px;
  }

}
</style>

<style lang="scss">
.alarm-replay-tip-main {
  padding: 12px;
  width: 348px;
  ul {
    margin: 0;
    padding: 0;
    margin-left: 20px;
    margin-top: -6px;
    li {
      list-style: disc;
      margin-top: 6px;
    }
  }

  .pic {
    margin-top: 6px;
  }
}
</style>
