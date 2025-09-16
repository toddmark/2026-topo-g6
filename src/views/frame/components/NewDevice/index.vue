<template>
  <div class="new-device-msg-container" v-show="count > 0">
    <el-badge class="userbar-badge" :value="count" :max="99" @click.native="openNewDeviceDialog">
      <el-tooltip content="新设备发现" effect="dark" placement="bottom">
        <div class="msg-wrapper">
          <i class="iconfont hite-msg">&#xe6c3;</i>
        </div>
      </el-tooltip>
    </el-badge>

    <NewDeviceDialog
      v-if="newDeviceDialogCfg.visible"
      :visible="newDeviceDialogCfg.visible"
      @close="closeNewDeviceDialog"
    />

    <hite-beeper
      type="websocket"
      topics="new_discovery_count"
      @beep="loadTotal"
    ></hite-beeper>
  </div>
</template>
<script>
import newDeviceDervice from "@/api/monitor/newDeviceDervice.js";
import NewDeviceDialog from "./components/NewDeviceDialog/index.vue";
import { getNewDeviceDialogCfg } from "./utils/config";

export default {
  name: "NewDevice",
  components: { NewDeviceDialog },
  data() {
    return {
      count: 0,
      newDeviceDialogCfg: getNewDeviceDialogCfg(),
    };
  },
  mounted() {
    this.loadTotal();
  },
  methods: {
    loadTotal() {
      newDeviceDervice.getNewDeviceCount().then((res) => {
        if (res.status === 200) {
          this.count = res.data;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    openNewDeviceDialog() {
      this.newDeviceDialogCfg.visible = true;
    },
    closeNewDeviceDialog() {
      this.newDeviceDialogCfg = getNewDeviceDialogCfg();
    },
  },
};
</script>
<style lang="scss">
.new-device-msg-container {
  margin-right: 26px;
  .userbar-badge {
    .el-badge__content.is-fixed {
      border: 0 none;
      top: 6px;
      right: 10px;
      height: 20px;
      line-height: 20px;
      min-width: 20px;
      padding: 0 4px;
      background-color: #f84040;
      cursor: pointer;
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

  .urgency-light {
    background: rgba(248, 64, 64, 0.15) !important;
  }
  .senior-light {
    background: rgba(172, 45, 233, 0.15) !important;
  }
  .lurgency-light {
    background: rgba(248, 130, 64, 0.15) !important;
  }
  .general-light {
    background: rgba(242, 235, 64, 0.15) !important;
  }
  .hint-light {
    background: rgba(68, 178, 255, 0.15) !important;
  }
  .urgency-dark {
    background: rgba(248, 64, 64, 0.2) !important;
  }
  .senior-dark {
    background: rgba(172, 45, 233, 0.2) !important;
  }
  .lurgency-dark {
    background: rgba(248, 130, 64, 0.2) !important;
  }
  .general-dark {
    background: rgba(242, 235, 64, 0.2) !important;
  }
  .hint-dark {
    background: rgba(68, 178, 255, 0.2) !important;
  }
}
</style>
