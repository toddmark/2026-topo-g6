
import AlarmLabel from "@/app/components/alarm/label";
import alarmService from "@/api/monitor/alarmService.js";
import fileService from "@/api/file/fileService.js";

import {
  getTopologyAlarmConf,
  topologyAlarmCount,
  topologyAlarmPage,
} from "@/api/topology";

export default {
  name: "TopoAlarm",

  props: {
    topologyId: {
      type: Number,
    },
    alarmConf: {
      type: Array,
    },
    // 告警面板开关
    topoAlarm: {
      type: Boolean,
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
          {
            name: "recoverTime",
            label: "恢复时间",
            type: Date,
            width: 180,
            hidden: () => {
              return this.current.alarmStatus == "ALARM";
            },
          },
          {
            name: "recoverReason",
            label: "恢复原因",
            type: "enum",
            enum: "alarm_recover_reason",
            width: 100,
            hidden: () => {
              return this.current.alarmStatus == "ALARM";
            },
          },
        ],
        operation: {
          width: 76,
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

          if (this.ensureForm.delayTime === 0) {
            params.confirmData.confirmInfo += '[再次告警：' + delayLabel + ']'
          } else {
            params.confirmData.confirmInfo += '[告警延迟' + delayLabel + ']'
          }

          alarmService.ensureDelayAlarm(params).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "确认成功",
                type: "success",
              });
              this.$store.dispatch("app/setAlarmConfirmed", true);
              this.closeEnsure();
              this.getConfig();
              this.getTable(this.activeName);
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
      document.onmousemove = (documentEvent) => {
        const offset = documentEvent.y - this.dragY;

        tabContent.style.height = oldTabHeight - offset + "px";
        tableContent.style.height = oldTableHeight - offset + "px";
      };

      document.onmouseup = () => {
        document.onmousemove = null;
        document.onmouseup = null;
      };
    },

    getDragImg() {
      return require(`@static/images/topo/toolbarBtn/drag-${this.$$theme}.svg`);
    },
    getStyle() {
      const tabsLength = this.tabs.length;
      return {
        height: tabsLength > 1 ?  '255px' : '290px',
      };
    }
  },
};
