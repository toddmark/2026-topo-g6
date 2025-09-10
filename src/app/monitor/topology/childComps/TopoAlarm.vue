<template>
  <div
    class="topo-alarm-container"
    ref="topoAlarm"
    :class="$$hiteConfig.topo.config.topoAlarm.allAlarm && 'onlyAllAlarm'"
  >
    <div v-if="$$hiteConfig.topo.config.topoAlarm.fixed" class="fixed-drag">
      <img
        @mousedown="mousedown"
        :src="`/static/images/topo/toolbarBtn/drag-${$$theme}.svg`"
        draggable="false"
      />
    </div>
    <!-- -->
    <el-tabs
      v-model="activeName"
      tab-position="left"
      style="height: 300px; overflow: auto"
      @tab-click="handleClick"
    >
      <el-tab-pane v-for="tab in tabs" :name="tab.index" :key="tab.title">
        <span slot="label">
          <el-badge
            :hidden="tab.count < 1"
            :value="tab.count"
            class="item"
            :max="99"
          >
            {{ tab.title }}
          </el-badge>
        </span>
      </el-tab-pane>
      <hite-main-table
        v-if="tableLoaded"
        ref="table"
        v-model="tableConfig"
        :page="page"
        @load="loadPage"
        :searchBar="false"
      >
        <template v-slot:row="data">
          <alarm-label
            v-if="data.column.name === 'alarmLevel'"
            :value="data.row.alarmLevel"
          ></alarm-label>
          <template v-if="data.column.name === 'theme'">
            {{
              data.row.alarmValue != null &&
              data.row.alarmValue != "" &&
              JSON.parse(data.row.alarmValue).label
            }}
          </template>
          <template v-if="data.column.name === 'indicatorLabel'">
            {{
              (data.row.indicatorKey != null && data.row.indicatorKey !== ""
                ? data.row.indicatorKey.split(":")[1]
                : "") + data.row.indicatorLabel
            }}
          </template>
          <template v-if="data.column.name == 'resourceLabel'">
            <a
              v-if="data.row.alarmType === 'trap'"
              style="color: #18afff"
              @click="() => handleTrapResourceClick(data)"
            >
              {{ data.row.resourceLabel }}
            </a>
            <a
              v-else
              @click="
                data.row.recoverReason != 'RESOURCE_DELETED'
                  ? $toPage({
                      name: 'performanceDetail',
                      params: {
                        meta: data.row.resourceClass,
                        template: 'resource',
                        id: data.row.resourceId,
                      },
                    })
                  : clickTip('资源已删除')
              "
              style="color: #18afff"
            >
              {{ data.row.resourceLabel }}
            </a>
          </template>

          <hite-enum
            v-if="data.column.name === 'confirmStatus'"
            :style="'color: ' + getConfirmStatusColor(data.row.confirmStatus)"
            :value="data.row.confirmStatus"
            enum="alarm_confirm_status"
          ></hite-enum>
        </template>
      </hite-main-table>
    </el-tabs>

    <hite-dialog
      title="留言"
      :visible.sync="dialogConfirmVisible"
      width="30%"
      @close="dialogConfirmVisible = false"
    >
      <hite-form
        :model="confirmForm"
        :rules="confirmRules"
        label-position="right"
        label-width="80px"
        ref="confirmForm"
        class="dialog-form leave-message-entry-form"
      >
        <hite-form-item label="留言" prop="confirmInfo">
          <hite-input
            v-model="confirmForm.confirmInfo"
            placeholder="请输入"
            type="textarea"
            maxlength="1000"
            :rows="4"
          ></hite-input>
        </hite-form-item>
        <hite-form-item label="文件" prop="fileCode" style="margin-bottom: 3px">
          <a
            class="upload-file"
            style="color: #46a0fc; line-height: 32px"
            @click="uploadFile"
            >点击上传</a
          >
          <form ref="fileform" style="display: none">
            <input type="file" ref="fileInput" @change="fileChange" />
          </form>
          <div class="file-list-container leave-message-entry-form">
            <div
              class="file-list"
              v-if="confirmForm.fileCode != null && confirmForm.fileCode != ''"
            >
              <i class="el-icon-document"></i>
              <hite-tooltip
                :content="confirmForm.fileName"
                effect="dark"
                placement="top"
              >
                <span class="file-name">{{ confirmForm.fileName }}</span>
              </hite-tooltip>
              <i class="file-success iconfont">&#xe63a;</i>
              <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
            </div>
          </div>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogConfirmVisible = false"
          >取消</hite-button
        >
        <hite-button @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-dialog
      title="告警确认"
      :visible.sync="dialogEnsureVisible"
      width="600px"
      @close="closeEnsure"
    >
      <hite-form
        :model="ensureForm"
        :rules="ensureRules"
        label-position="right"
        label-width="100px"
        ref="ensureForm"
        class="dialog-form leave-message-entry-form"
      >
        <hite-form-item
          label="再次告警提醒"
          prop="delay"
          v-if="ensureForm.alarmType !== 'storm'"
        >
          <hite-radio-group
            v-model="ensureForm.delayTime"
            :options="delayTimeOptions"
          >
          </hite-radio-group>
        </hite-form-item>
        <hite-form-item label="确认信息" prop="confirmData.confirmInfo">
          <hite-input
            v-model="ensureForm.confirmData.confirmInfo"
            placeholder="请输入"
            type="textarea"
            maxlength="1000"
            :rows="4"
          ></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEnsure">取消</hite-button>
        <hite-button @click="confirmEnsureAlarm">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-beeper
      type="websocket"
      topics="alarm_change"
      @beep="initAlarmCount"
    ></hite-beeper>
    <hite-beeper
      v-if="isBeeper"
      type="timer"
      :timeout="1"
      @beep="refreshDuration"
    ></hite-beeper>
  </div>
</template>

<script>
import AlarmLabel from "@/app/components/alarm/label";
import alarmService from "@/api/monitor/alarmService.js";
import fileService from "@/api/file/fileService.js";

import {
  getTopologyAlarmConf,
  topologyAlarmCount,
  topologyAlarmPage,
} from "@/api/topology";
import { throttle } from "lodash";

export default {
  name: "TopoAlarm",

  props: {
    topologyId: {
      type: Number,
    },
    alarmConf: {
      type: Array,
    },
    topoAlarm: {
      type: Boolean,
    },
    parent: {
      type: Object,
    },
  },

  components: {
    AlarmLabel,
  },
  data() {
    return {
      tabs: [],
      activeName: "0",
      changeTab: false,
      tableConfig: {
        selectMode: false,
        propHeight: "100%",
        refresh: {
          topics: "alarm_change",
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (
            column.property == "resourceLabel" ||
            column.property == "detectorLabel"
          ) {
            return { color: "#18AFFF" };
          }
        },
        columns: [
          {
            name: "alarmLabel",
            label: "告警名称",
            width: 600,
            type: "router",
            router: { name: "alarmDetail", params: "id" },
            widthFixed: true,
          },
          {
            name: "alarmLevel",
            label: "告警等级",
            type: "template",
            enum: "monitor_detector_level",
            width: 115,
            widthFixed: true,
          },
          {
            name: "indicatorLabel",
            label: "指标名称",
            type: "template",
            width: 100,
            hidden: () => {
              return this.current.alarmType !== "perf";
            },
          },
          {
            name: "_content",
            label: "日志内容",
            search: false,
            hidden: () => {
              return this.current.alarmType !== "syslog";
            },
          },
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 120,
            type: "router",
            router: {
              name: "resourceView",
              params: [
                { paramKey: "meta", key: "resourceClass" },
                { template: "resource" },
                { paramKey: "id", key: "resourceId" },
              ],
            },
            hidden: () => {
              return this.current.alarmType !== "trap";
            },
          },
          {
            name: "theme",
            label: "主题",
            type: "template",
            width: 180,
            search: false,
            sortable: false,
            hidden: () => {
              return this.current.alarmType !== "trap";
            },
          },
          {
            name: "alarmTime",
            label: "告警时间",
            type: Date,
            width: 180,
          },
          {
            name: "duration",
            label: "持续时长",
            width: 150,
            search: false,
            sortable: false,
          },
          // {
          //   name: "recoverTime",
          //   label: "恢复时间",
          //   type: Date,
          //   width: 180,
          //   hidden: () => {
          //     return this.current.alarmStatus == "ALARM";
          //   },
          // },
          // {
          //   name: "recoverReason",
          //   label: "恢复原因",
          //   type: "enum",
          //   enum: "alarm_recover_reason",
          //   width: 100,
          //   hidden: () => {
          //     return this.current.alarmStatus == "ALARM";
          //   },
          // },
        ],
        operation: {
          width: 90,
          actions: [
            {
              label: "确认",
              icon: "&#xe630;",
              act: this.ensureAlarm,
              permission: "monitor:alarm:recover",
              validate: (row, index) => {
                return row.alarmStatus == "ALARM";
              },
            },
            {
              label: "留言",
              icon: "&#xe6a4;",
              act: this.popConfirmAlarm,
              permission: "monitor:alarm:message",
            },
          ],
        },
        sort: { column: "alarmTime", order: "desc" },
      },
      page: [],
      tableLoaded: false,
      current: {
        alarmType: "",
        alarmStatus: "",
      },
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: "",
      },
      dialogConfirmVisible: false,
      confirmRules: {
        confirmInfo: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      isBeeper: false,
      dragY: 0,
      ensureForm: {
        alarmIds: [],
        delayTime: 0,
        alarmType: "",
        confirmData: {
          confirmInfo: "",
        },
      },
      ensureRules: {
        "confirmData.confirmInfo": [
          { required: true, message: "不能为空", trigger: "blur" },
        ],
      },
      dialogEnsureVisible: false,
      delayTimeOptions: [
        {
          label: "不延迟",
          value: 0,
        },
        {
          label: "10分钟",
          value: 600,
        },
        {
          label: "30分钟",
          value: 1800,
        },
        {
          label: "1小时",
          value: 3600,
        },
        {
          label: "6小时",
          value: 21600,
        },
        {
          label: "12小时",
          value: 43200,
        },
      ],
    };
  },

  watch: {
    topologyId(newVal) {
      if (newVal) {
        this.getConfig();
      }
    },

    alarmConf(newVal) {
      if (newVal) {
        this.getConfig();
      }
    },

    topoAlarm(newVal) {
      if (newVal) {
        this.getConfig();
      }
    },
  },

  mounted() {
    this.getConfig();
    const isFixed = this.$$hiteConfig.topo.config.topoAlarm.fixed;
    if (isFixed) {
      if (this.$refs.topoAlarm) {
        const dom = this.$refs.topoAlarm;
        document.body.append(dom.parentElement);
      }
    }
  },

  methods: {
    loadPage(config) {
      if (this.changeTab) {
        config.pageNum = 1;
      }

      this.changeTab = false;
      if (this.activeName) {
        config.filters = [...config.filters];

        this.getTable(this.activeName, config);
      }
    },

    getConfig() {
      if (!this.topoAlarm) {
        // 如果底部告警关闭，那么不继续调用接口查询
        return;
      }
      this.tabs = this.alarmConf.map((item) => ({
        ...item,
        index: item.index.toString(),
      }));

      topologyAlarmCount(this.topologyId).then((res) => {
        if (res.status === 200) {
          const newTabs = [];
          if (res.data.length > 0) {
            res.data.map((item, index) => {
              if (this.tabs[index]) {
                newTabs.push({
                  ...this.tabs[index],
                  count: item.count,
                });
              }
            });
            this.tabs = newTabs;
            if (!this.activeName) {
              this.activeName = this.tabs[0]?.index.toString();
            }
          }
          const current = this.tabs[Number(this.activeName)];
          this.current = {
            alarmType: current.alarmType,
            alarmStatus: current.alarmStatus,
          };
          this.tableLoaded = true;
          this.isBeeper = true;
        }
      });
    },

    handleClick(item, event) {
      this.changeTab = true;
      this.activeName = item.index;
      const current = this.tabs.filter((tab) => tab.index == item.index)[0];
      this.isBeeper = false;
      this.tableLoaded = false;
      this.current = {
        alarmType: current.alarmType,
        alarmStatus: current.alarmStatus,
      };
      this.$nextTick(() => {
        this.tableLoaded = true;
        this.isBeeper = true;
      });
      // this.getTable(current.index);
    },

    getTable(id, config) {
      if (!this.topoAlarm) {
        // 如果底部告警关闭，那么不继续调用接口查询
        return;
      }
      if (!config) {
        config = {
          pageNum: 1,
          pageSize: 15,
          filters: [],
          order: "",
          sort: {
            column: "alarmTime",
            order: "desc",
          },
        };
      }
      if (this.$$hiteConfig.topo.config.topoAlarm.allAlarm) {
        // !泰雷兹并不是 allAlarm，这里名称有歧义。泰雷兹是性能 perf 和 trap 的当前告警
        config.filters = [
          {
            column: "alarmType",
            comparison: "IN",
            params: '["perf","trap"]',
            condition: "AND",
          },
          {
            column: "alarmStatus",
            comparison: "IN",
            params: "ALARM",
            condition: "AND",
          },
        ];
      }
      topologyAlarmPage(this.topologyId, id, config).then((res) => {
        if (res.status == 200) {
          if (res.data.rows && res.data.rows.length > 0) {
            res.data.rows = res.data.rows.map((item) => {
              this.$set(
                item,
                "duration",
                this.__formatDuration(item.alarmTime, item.recoverTime)
              );
              return item;
            });
          }
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
          this.tableLoaded = true;
          this.isBeeper = true;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },

    refreshDuration() {
      if (this.page && this.page.length > 0) {
        this.page.forEach((item) => {
          item.duration = this.__formatDuration(
            item.alarmTime,
            item.recoverTime
          );
        });
      }
    },

    getConfirmStatusColor(status) {
      if (status == "2") {
        return "";
      } else {
        return "#339F28";
      }
    },
    closeEnsure() {
      this.dialogEnsureVisible = false;
      this.ensureForm.alarmIds = [];
      this.ensureForm.delayTime = 0;
      this.ensureForm.alarmType = "";
      this.ensureForm.confirmData.confirmInfo = "";
    },
    ensureAlarm({ id, alarmType }) {
      this.ensureForm.alarmIds = [id];
      this.ensureForm.alarmType = alarmType;
      this.dialogEnsureVisible = true;
    },
    confirmEnsureAlarm() {
      this.$refs.ensureForm.validate((valid) => {
        if (valid) {
          const params = JSON.parse(JSON.stringify(this.ensureForm));
          if (this.ensureForm.alarmType === "storm") {
            Reflect.deleteProperty(params, "delayTime");
          } else {
            params.delayTime = params.delayTime <= 0 ? null : params.delayTime;
          }
          const delayLabel = this.delayTimeOptions.find(
            (item) => item.value === this.ensureForm.delayTime
          ).label;
          if(delayLabel === '不延迟'){
            params.confirmData.confirmInfo += '[告警' + delayLabel + ']'
          } else {
            params.confirmData.confirmInfo += "[告警延迟" + delayLabel + "]";
          }
          alarmService.ensureDelayAlarm(params).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "确认成功",
                type: "success",
              });
              this.$store.dispatch("app/setAlarmConfirmed", true);
              this.closeEnsure();
            } else {
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },
    popConfirmAlarm({ id }) {
      this.confirmForm.alarmId = id;
      this.confirmForm.confirmInfo = "";
      this.confirmForm.fileCode = "";
      this.confirmForm.fileName = "";
      this.dialogConfirmVisible = true;
    },
    confirmAlarm() {
      this.$refs.confirmForm.validate(async (valid) => {
        if (valid) {
          if (this.confirmForm.fileCode) {
            await fileService.confirmUpload(this.confirmForm.fileCode);
          }
          alarmService.confirmAlarm(this.confirmForm).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "留言成功",
                type: "success",
              });
              this.dialogConfirmVisible = false;
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },

    uploadFile() {
      this.$refs.fileInput.click();
    },

    fileChange(e) {
      const file = e.target.files[0];
      if (file) {
        const mb = file.size / (1024 * 1024);
        if (mb > 5) {
          this.$message({
            message: "文件不能超过5M，请重新上传！",
            type: "warning",
          });
          return;
        }
        const formData = new FormData();
        formData.append("file", file);
        fileService.upload(formData, this.fileCategory).then((res) => {
          if (res.status == 200) {
            this.confirmForm.fileCode = res.data;
            const pos = this.$refs.fileInput.value.lastIndexOf("\\");
            this.confirmForm.fileName = this.$refs.fileInput.value.substring(
              pos + 1
            );
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        });
      }
    },
    initAlarmCount() {
      this.getConfig();
    },
    removeFile() {
      this.$refs.fileInput.value = "";
      this.confirmForm.fileCode = "";
      this.confirmForm.fileName = "";
    },

    mousedown(e) {
      this.dragY = e.y;
      const tabContent =
        this.$refs.topoAlarm.getElementsByClassName("el-tabs")[0];
      const tableContent = this.$refs.topoAlarm.getElementsByClassName(
        "main-table-container"
      )[0];
      const oldTabHeight = tabContent.getBoundingClientRect().height;
      const oldTableHeight = tableContent.getBoundingClientRect().height;
      const boxDom = this.parent.$refs["rightAttrBox"].$refs["rightDrawerBox"];
      const oldBoxDomHeight = boxDom?.getBoundingClientRect().height;
      const leftTreeDom = this.parent.getLeftTree().$refs["treeMenuContainer"];
      const oldLeftTreeDomHeight = leftTreeDom?.getBoundingClientRect().height;
      const onmousemove = (documentEvent) => {
        const offset = documentEvent.y - this.dragY;
        let newTabHeight = oldTabHeight - offset;
        let newTableHeight = oldTableHeight - offset;
        if (newTabHeight < 500) {
          tabContent.style.height = newTabHeight + "px";
          tableContent.style.height = newTableHeight + "px";
          leftTreeDom.style.height = oldLeftTreeDomHeight + offset + "px";

          if (boxDom) {
            boxDom.style.height = oldBoxDomHeight + offset + "px";
          }
          this.parent.renderTopologyLayout(newTableHeight);
        }
      };
      document.onmousemove = throttle(onmousemove, 20);
      document.onmouseup = () => {
        document.onmousemove = null;
        document.onmouseup = null;
      };
    },
  },
};
</script>

<style lang="scss" scoped>
.topo-alarm-container {
  position: relative;
  background: var(--basic-bg-color);
  z-index: 1;
  border-top: 1px solid var(--leftside-body-border-color);
  width: 100%;

  ::v-deep {
    .el-badge__content.is-fixed {
      top: -2px;
      right: -24px;
      transform: scale(0.8);
    }
    .el-tabs.el-tabs--left .el-tabs__header .el-tabs__item {
      padding: 0 24px;
    }
    .el-tabs__content {
      height: 100%;
    }
  }

  &.onlyAllAlarm {
    ::v-deep {
      .el-tabs__header {
        display: none;
      }
    }
  }
}

.leave-message-entry-form {
  ::v-deep {
    .el-form-item__content {
      display: flex;
      .upload-file {
        white-space: nowrap;
      }
    }
  }

  &.file-list-container {
    flex: 1;
    overflow: hidden;
    margin-left: 20px;
    .file-list {
      color: var(--basic-font-color);
      max-width: 100%;
      display: inline-flex;
      float: right;
      height: 32px;
      line-height: 32px;
      .el-icon-document {
        line-height: 32px;
      }
      .file-name {
        flex: 1;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        color: var(--basic-font-color);
      }
      .file-success,
      .file-remove {
        font-size: 12px;
      }
      .file-success {
        display: inline-block;
        color: #52bc47;
      }
      .file-remove {
        display: none;
        color: var(--basic-font-color);
        cursor: pointer;
      }
      &:hover {
        .file-success {
          display: none;
        }
        .file-remove {
          display: inline-block;
        }
      }
    }
  }
}
</style>
<style lang="scss">
.topo-alarm-fixed {
  position: fixed;
  width: 100%;
  bottom: 0;
  left: 0;
  z-index: 3000;
}
.fixed-drag {
  user-select: none;
  text-align: center;
  position: relative;
  top: 12px;
  z-index: 1;
  margin-top: -12px;
  img {
    cursor: n-resize;
  }
}
</style>
