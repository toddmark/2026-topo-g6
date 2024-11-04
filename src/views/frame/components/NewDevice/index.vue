<template>
  <div class="new-device-msg-container" v-show="count > 0">
    <el-badge class="userbar-badge" :value="count" :max="99">
      <el-tooltip content="新设备发现" effect="dark" placement="bottom">
        <div class="msg-wrapper" @click="openNewDeviceDialog">
          <i class="iconfont hite-msg">&#xe6c3;</i>
        </div></el-tooltip
      >
    </el-badge>
    <hite-dialog
      class="common-dialog"
      title="新设备发现"
      :visible.sync="newDeviceVisible"
      top="9vh"
      width="1275px"
      height="80%"
      @close="newDeviceVisible = false"
    >
      <div class="dialog-wrapper rule-select" v-if="newDeviceVisible">
        <div class="dialog-table">
          <hite-main-table
            ref="newDeviceTable"
            :config="newDeviceTableConfig"
            :page="newDevicePage"
            @load="loadNewDevicePage"
            :searchBar="false"
          >
            <template v-slot:row="data">
              <alarm-label
                v-if="data.column.name === 'level'"
                :value="data.row.level"
              />
              <hite-checkbox
                v-if="data.column.name == 'manualRecover'"
                v-model="data.row.manualRecover"
                disabled
              ></hite-checkbox>
              <template v-if="data.column.name == 'indicator'">
                <span v-if="data.row.indicator">{{
                  data.row.indicator.label
                }}</span>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="newDeviceVisible = false"
          >关闭</hite-button
        >
      </div>
    </hite-dialog>
    <add-to-lib-dialog
      v-if="addToLibDialogCfg.visible"
      :visible="addToLibDialogCfg.visible"
      :id="addToLibDialogCfg.id"
      @close="closeAddToLibDialog"
    ></add-to-lib-dialog>
    <hite-beeper
      type="websocket"
      topics="new_discovery_count"
      @beep="loadTotal"
    ></hite-beeper>
  </div>
</template>

<script>
import newDeviceDervice from "@/api/monitor/newDeviceDervice.js";
import AddToLibDialog from "./components/AddToLibDialog/index.vue";
import { getAddToLibDialogCfg } from "./utils/config.js";

export default {
  components: { AddToLibDialog },
  data() {
    return {
      count: 0,
      newDeviceVisible: false,
      newDeviceTableConfig: {
        selectMode: false,
        rowKey: "id",
        refresh: {
          topics: "new_discovery_status_change",
        },
        columns: [
          {
            name: "metaClass",
            label: "资源类型",
            type: "meta",
            width: 110,
            widthFixed: true,
          },
          {
            name: "label",
            label: "资源名称",
            width: 169,
          },
          {
            name: "ip",
            label: "IP地址",
            width: 150,
            type: "IP",
            widthFixed: true,
          },
          {
            name: "sourceIp",
            label: "接入设备IP",
            width: 150,
            type: "IP",
          },
          {
            name: "portIfindex",
            label: "接入端口",
            width: 150,
          },
          {
            name: "discoveryTime",
            label: "发现时间",
            type: "Date",
            width: 170,
            widthFixed: true,
          },
          {
            name: "sourceType",
            label: "来源",
            search: false,
            type: "enum",
            options: [
              { value: 1, label: "新设备发现" },
              { value: 2, label: "摄像头嗅探" },
            ],
            width: 110,
            widthFixed: true,
          },
          {
            name: "status",
            label: "状态",
            type: "enum",
            options: [
              { value: 0, label: "未确认" },
              { value: 1, label: "已确认" },
              { value: 2, label: "自动入库" },
            ],
            width: 80,
            widthFixed: true,
            search: false,
          },
        ],
        operation: {
          width: 80,
          actions: [
            {
              name: "import",
              label: "入库",
              icon: "&#xe65c;",
              act: this.addToLib,
              validate: (row, index) => {
                return row.status == 0;
              },
            },
            {
              name: "del",
              label: "删除",
              icon: "&#xe6c4;",
              act: this.delNewDevice,
              hide: true,
              validate: (row, index) => {
                return row.status == 1 || row.status == 2;
              },
            },
            {
              name: "ignore",
              label: "忽略",
              icon: "&#xe6c5;",
              act: this.delNewDevice,
              hide: true,
              validate: (row, index) => {
                return row.status == 0;
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      newDevicePage: [],
      addToLibDialogCfg: getAddToLibDialogCfg(),
    };
  },
  computed: {},
  created() {},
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
    fetchNewDevice() {
      const config = { filters: [], pageNum: 1, pageSize: 1 };
      newDeviceDervice.queryNewDeviceList(config).then((res) => {
        if (res.status === 200) {
          this.newDevicePage = res.data.rows;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    loadNewDevicePage(config) {
      newDeviceDervice.queryNewDeviceList(config).then((res) => {
        if (res.status === 200) {
          this.newDevicePage = res.data.rows;
          this.newDeviceTableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    openNewDeviceDialog() {
      this.newDevicePage = [];
      this.newDeviceVisible = true;
    },
    addToLib(row) {
      const ifDiscoveredLink = this.__isMeta(row.metaClass, "Link");

      if (ifDiscoveredLink) {
        this.confirmNewDevice(row);
      } else {
        this.openAddToLibDialog(row);
      }
    },
    openAddToLibDialog({ id }) {
      this.addToLibDialogCfg.visible = true;
      this.addToLibDialogCfg.id = id;
    },
    closeAddToLibDialog() {
      this.addToLibDialogCfg = getAddToLibDialogCfg();
    },
    confirmNewDevice({ id }) {
      this.$hiteConfirm("是否需要将设备入库?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          newDeviceDervice.importNewDeviceToDB({ id }).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "确认成功",
                type: "success",
              });
            } else {
              this.$errorTip(res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    delNewDevice({ id, status }) {
      const title = status == 0 ? "忽略" : "删除";
      this.$hiteConfirm("确认" + title + "吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          newDeviceDervice.deleteNewDevice(id).then((res) => {
            if (res.status === 200) {
              this.$batchInfo({ data: res.data, type: title });
              this.$refs.newDeviceTable.reloadData();
            } else {
              this.$errorTip(title + "失败:" + res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
  },
  watch: {
    count: {
      handler(val) {
        if (val === 0) {
          this.list = [];
        }
      },
    },
  },
};
</script>

<style lang="scss">
.new-device-msg-container {
  margin-right: 30px;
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
