<template>
  <div class="alarm-statistic-msg-container" v-show="count > 0">
    <el-badge
      class="userbar-badge"
      :class="getClassName()"
      :value="count"
      :max="99"
    >
      <el-tooltip content="当前告警" effect="dark" placement="bottom">
        <div class="msg-wrapper" @click="toMonitorAlarmPage">
          <i class="iconfont hite-msg">&#xe6c9;</i>
        </div></el-tooltip
      >
    </el-badge>
    <hite-beeper type="websocket" topics="alarm_change" @beep="loadTotal"></hite-beeper>
  </div>
</template>
<script>
import alarmService from "@/api/monitor/alarmService";
import { getObject, getNumber } from "@/utils/index";

const levelMap = {
  5: {
    label: "紧急",
    class: "userbar-badge-urgency",
  },
  4: {
    label: "高级",
    class: "userbar-badge-senior",
  },
  3: {
    label: "普通",
    class: "userbar-badge-lurgency",
  },
  2: {
    label: "警告",
    class: "userbar-badge-general",
  },
  1: {
    label: "提示",
    class: "userbar-badge-hint",
  },
};

export default {
  name: "AlarmStatistic",
  data() {
    return {
      count: 0,
      maxAlarmLevel: 0,
    };
  },
  created() {
    this.loadTotal();
  },
  methods: {
    loadTotal() {
      alarmService.getAlarmStatistic().then((res) => {
        if (res.status === 200) {
          const data = getObject(res.data);
          const count = getNumber(data.count);
          const level = getNumber(data.level);

          this.count = count;
          this.maxAlarmLevel = level;
        }
      });
    },
    getClassName() {
      if (this.maxAlarmLevel != null) {
        const config = levelMap[this.maxAlarmLevel];
        if (config) {
          return config.class;
        }
      }

      return "";
    },
    toMonitorAlarmPage() {
      this.$toPage({
        name: "alarmHistoryPage",
        params: {
          resourceId: -1,
          detectorId: -1,
        },
        query: { source: "alarmStatistic" },
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.alarm-statistic-msg-container {
  margin-right: 30px;
  .userbar-badge {
    ::v-deep {
      .el-badge__content.is-fixed {
        border: 0 none;
        top: 6px;
        right: 10px;
        height: 20px;
        line-height: 20px;
        min-width: 20px;
        padding: 0 4px;
      }
    }
  }
  .msg-wrapper {
    width: 20px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    cursor: pointer;
    .hite-msg {
      font-size: 20px;
      color: #ffffff;
    }
  }

  .msg-card {
    position: absolute;
    width: 400px;
    top: 55px;
    right: 2px;
    z-index: 6000;
    padding: 8px 16px 8px 16px;
    background: var(--basic-bg-color);
    box-shadow: var(--msg-card-box-shadow);
    border: 1px solid var(--msg-card-border-color);

    .el-card__header {
      padding: 0;
      border-bottom: 1px solid var(--msg-card__header_border-bottom);
    }
    .msg-header {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .msg-header-item {
        height: 38px;
        font-size: 14px;
        font-weight: 400;
        color: var(--msg-header-item-color);
        line-height: 38px;
        display: flex;
        align-items: center;
        .icon-item {
          font-size: 16px;
        }
      }
    }
    .msg-body {
      max-height: 462px;
      overflow-y: auto;
      overflow-x: hidden;
      .notice-message {
        border-radius: 4px;
        padding-right: 4px;
        width: 360px;
        &:not(&:last-of-type) {
          margin-bottom: 8px;
        }
        .msg-content {
          padding: 6px 20px;
          border-radius: 2px 2px 2px 2px;
          position: relative;
          .msg-content-row {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            cursor: pointer;
            .msg-content-icon {
              margin-right: 20px;
              .message-icon {
                width: 24px;
                height: 24px;
              }
            }
            .msg-content-text {
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              line-height: 26px;
              flex: 1;
              overflow: hidden;
              word-break: break-all;
              .msg-content-text-row {
                overflow: hidden;
                .content-label {
                  font-weight: 600;
                  float: left;
                }
                .content-info {
                  word-wrap: break-word;
                  display: block;
                  overflow: hidden;
                }
              }
            }
          }
          .msg-close {
            position: absolute;
            top: 6px;
            right: 6px;
            color: #39adff;
            font-size: 12px;
            cursor: pointer;
          }
        }
      }

      .no-message {
        height: 462px;
        .no-msg-wrapper {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
        .no-new-msg {
          width: 64px;
          height: 64px;
        }
        .no-msg-text {
          height: 26px;
          line-height: 26px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
        }
      }
    }
    .more-message {
      p {
        text-align: center;
        .more-text {
          display: inline-block;
          padding: 5px;
          font-size: 14px;
          font-weight: 400;
          text-align: center;
          cursor: pointer;
          .more-icon {
            color: #18afff;
            margin-bottom: 4px;
            transform: rotate(90deg);
          }
        }
      }
    }
  }
}

.userbar-badge-urgency {
  ::v-deep {
    .el-badge__content {
      background-color: #f84040;
    }
  }
}
.userbar-badge-senior {
  ::v-deep {
    .el-badge__content {
      background-color: #ac2de9;
    }
  }
}
.userbar-badge-lurgency {
  ::v-deep {
    .el-badge__content {
      background-color: #f88240;
    }
  }
}
.userbar-badge-general {
  ::v-deep {
    .el-badge__content {
      background-color: #f2eb40;
    }
  }
}
.userbar-badge-hint {
  ::v-deep {
    .el-badge__content {
      background-color: #44b2ff;
    }
  }
}
</style>
