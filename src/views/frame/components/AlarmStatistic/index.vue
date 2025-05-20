<template>
  <div class="alarm-statistic-msg-container">
    <el-badge
      class="userbar-badge"
      :value="count"
      :max="99"
    >
      <el-tooltip content="当前告警" effect="dark" placement="bottom">
        <div
          class="msg-wrapper"
          @click="toMonitorAlarmPage"
          @contextmenu.prevent="openContextMenu"
        >
          <i class="iconfont hite-msg">&#xe6c9;</i>
        </div>
      </el-tooltip>
    </el-badge>
    <hite-beeper
      type="websocket"
      topics="alarm_change"
      @beep="debounceUtil.call(refresh)"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      :topics="alarmTipTopic"
      @beep="showAlartTip"
    ></hite-beeper>
  </div>
</template>
<script>
import alarmService from "@/api/monitor/alarmService";
import { getObject, getArray, tryParse, getNumber } from "@/utils/index";
import AlarmLabel from "@/app/components/alarm/label";
import DebounceUtil from "@/utils/lodash/debounceUtil";
import { openNotify } from "./utils/index";
import { levelMap } from "./utils/config";

export default {
  name: "AlarmStatistic",
  components: { AlarmLabel },
  data() {
    const dictionaryCache = this.$store.getters.dictionaryInfo;
    const levelEnumOptions = [];
    dictionaryCache["monitor_detector_level"].options.forEach((op) => {
      levelEnumOptions.push({
        label: op.label,
        value: op.value,
        onClick: () => {
          this.setAlarmCountConfig(op.value);
        },
      });
    });
    return {
      count: 0,
      maxAlarmLevel: 0,
      alarmTipTopic: "notice_message_" + this.$store.getters.userInfo.id,
      levelEnumOptions,
      alarmLevelRingConfig: 0,
      debounceUtil: new DebounceUtil(),
    };
  },
  watch: {
    "$store.state.app.alarmConfirmed": {
      handler(val) {
        if (!val) return;
        this.debounceUtil.call(this.refresh);
      },
    },
  },
  created() {
    this.refresh();
    this.debounceUtil.add(this.refresh, 1000);
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
  },
  methods: {
    refresh() {
      this.getAlarmCountConfig(() => {
        this.loadTotal();
      });
    },
    updateCheck() {
      this.levelEnumOptions = this.levelEnumOptions.map((item) => ({
        ...item,
        icon:
          this.alarmLevelRingConfig.toString() === item.value.toString()
            ? "el-icon-circle-check"
            : "",
      }));
    },
    setAlarmCountConfig(val) {
      alarmService.setAlarmLevelRingConifg(val).then((res) => {
        if (res.status === 200) {
          this.$success(res.message);
          this.alarmLevelRingConfig = val;
          this.updateCheck();
          this.loadTotal();
        }
      });

      let historyPageVue = this.$route.matched.filter(
        (item) => item.name === "alarmHistoryPage"
      );
      if (historyPageVue.length > 0) {
        historyPageVue = historyPageVue[0];
        this.$route.params.alarmLevelRingConfig = val;
        historyPageVue.instances.default.initQueryCondition().then(() => {
          historyPageVue.instances.default.$refs.table.reloadData();
        });
      }
    },

    getAlarmCountConfig(fn) {
      alarmService.getAlarmLevelRingConifg().then((res) => {
        if (res.status === 200) {
          this.alarmLevelRingConfig = res.data;
          this.updateCheck();
          if (fn) {
            fn();
          }
        }
      });
    },

    showAlartTip(data) {
      if (!data) return;

      const obj = getObject(data);
      const msgList = getArray(obj[this.alarmTipTopic]);

      msgList.forEach((msg) => {
        const alarmTipConfig = tryParse(msg, {}, false);
        const ifAlarmType = "alarm" === alarmTipConfig.noticeType;

        if (ifAlarmType) {
          let { tipEnable, alarmId } = alarmTipConfig;

          // 显示告警提示
          if (tipEnable && !this.__isEmptyStrOrNull(alarmId)) {
            openNotify({ vm: this, data: alarmTipConfig });
          }
        }
      });
    },

    loadTotal(data) {
      alarmService.getAlarmStatistic(this.alarmLevelRingConfig).then((res) => {
        if (res.status === 200) {
          const data = getObject(res.data);
          const count = getNumber(data.count);
          const level = getNumber(data.level);

          this.count = count;
          this.maxAlarmLevel = level;
          if (this.maxAlarmLevel != null) {
            const elBadgeContent = document.querySelector('.alarm-statistic-msg-container .userbar-badge .el-badge__content.is-fixed')
            elBadgeContent.classList.forEach(cl => {
              if(cl.startsWith('alarm-level-')) {
                elBadgeContent.classList.remove(cl)
              }
            })
            const maxAlarmLevelClassName = this.__getAlarmLevelBgColor(this.maxAlarmLevel)
            elBadgeContent.classList.add(maxAlarmLevelClassName)
          }
        }
      });
    },

    toMonitorAlarmPage() {
      this.$toPage({
        name: "alarmHistoryPage",
        params: {
          alarmLevelRingConfig: this.alarmLevelRingConfig,
        },
        query: {
          source: "alarmStatistic",
          resourceId: -1,
          detectorId: -1,
        },
      });
    },

    openContextMenu() {
      if (!this.$$hiteConfig.global.config.rightTopCornerRing) {
        return;
      }
      this.$contextmenu({
        items: [
          {
            label: "告警等级设置",
            icon: "el-icon-setting",
            divided: true,
            minWidth: 0,
            children: this.levelEnumOptions,
          },
        ],
        event,
        //x: event.clientX,
        //y: event.clientY,
        customClass: "alarm-right-ring-custom-class common-contextmenu",
        zIndex: 3001,
        minWidth: 230,
      });

      return false;
    },
  },
};
</script>
<style lang="scss" scoped>
.alarm-statistic-msg-container {
  margin-right: 26px;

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

<style lang="scss">
div.hite-notification__alarm-tip {
  width: 420px;
  padding: 12px 9px 8px 12px;

  .el-notification__group {
    flex: 1;
    margin: 0;
    overflow: hidden;

    .hite-form {
      margin-right: -10px;

      .el-form-item {
        padding-right: 10px !important;
        margin-bottom: 8px;

        .el-form-item__content {
          line-height: 22px;

          .alarm-level-label {
            position: relative;
            top: -1px;
            cursor: unset;
          }
        }

        .el-form-item__label {
          line-height: 22px;
          padding-right: 0;
          font-weight: 600;
        }

        .alarm-tip-content {
          line-height: 22px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        .hite-placeholder {
          cursor: pointer;

          .alarm-label {
            color: #39adff;
            cursor: pointer;
          }
          .link-tooltip-text {
            div {
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }
        }
      }
    }
  }

  .el-notification__title {
    color: var(--basic-font-color);
    font-size: 14px;
    font-weight: 600;
    line-height: 22px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding-right: 32px;
  }

  .el-notification__content {
    color: var(--text-color);
    margin-top: 16px;

    .hite-placeholder {
      line-height: 22px;
      display: inline-block;
      vertical-align: top;
      width: 100%;
    }
  }

  .el-notification__closeBtn {
    color: var(--el-dialog__headerbtn-el-icon-color);
    top: 15px;
    right: 12px;
  }
}

.alarm-right-ring-custom-class {
  .menu_item_icon {
    font-size: 18px;
  }
}
</style>
