import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";
import { getString, tryParse } from "@/utils/index";
import { getTreeDataWithCount, getTreeData } from "./utils/tree";
import AlarmLabel from '@/app/components/alarm/label';

export default {
  name: "alarmHistoryPage",
  components: {
    AlarmLabel
  },
  data() {
    return {
      treeData: [],
      targetTypes: [],
      defaultProps: {
        children: "children",
        label: "label",
      },
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: "",
      },
      excludeAlarmType: null,
      config: {
        alarmType: null,
        alarmStatus: null,
        resourceId: null,
        detectorId: null,
      },
      currTreeId: -1,
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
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
            width: 100,
            type: "router",
            router: { name: "alarmDetail", params: "id" },
          },
          {
            name: "alarmLevel",
            label: "告警等级",
            type: "template",
            enum: "monitor_detector_level",
            width: 100,
            widthFixed: true,
          },
          {
            name: "indicatorLabel",
            label: "指标名称",
            type: "template",
            width: 100,
            hidden: () => {
              return this.config.alarmType !== "perf";
            },
          },
          {
            name: "_content",
            label: "日志内容",
            search: false,
            hidden: () => {
              return this.config.alarmType !== "syslog";
            },
          },
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 120,
            type: "router",
            router: {
              name: "resourceShow",
              params: [
                { paramKey: "meta", key: "resourceClass" },
                { template: "resource" },
                { paramKey: "id", key: "resourceId" },
              ],
            },
            hidden: () => {
              return this.config.alarmType !== "trap";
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
              return this.config.alarmType !== "trap";
            },
          },
          {
            name: "alarmTime",
            label: "告警时间",
            type: Date,
            width: 160,
            widthFixed: true,
          },
          {
            name: "duration",
            label: "持续时长",
            width: 150,
            widthFixed: true,
            search: false,
            sortable: false,
          },
          {
            name: "recoverTime",
            label: "恢复时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "recoverReason",
            label: "恢复原因",
            type: "enum",
            enum: "alarm_recover_reason",
            width: 80,
          },
        ],
        sort: { column: "alarmTime", order: "desc" },
      },
      tableConfigTrapSyslog: {
        selectMode: "multi",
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
            width: 100,
            type: "router",
            router: { name: "alarmDetail", params: "id" },
          },
          {
            name: "alarmLevel",
            label: "告警等级",
            type: "template",
            enum: "monitor_detector_level",
            width: 100,
            widthFixed: true,
          },
          {
            name: "indicatorLabel",
            label: "指标名称",
            type: "template",
            width: 100,
            hidden: () => {
              return this.config.alarmType !== "perf";
            },
          },
          {
            name: "_content",
            label: "日志内容",
            search: false,
            hidden: () => {
              return this.config.alarmType !== "syslog";
            },
          },
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 120,
            type: "router",
            router: {
              name: "resourceShow",
              params: [
                { paramKey: "meta", key: "resourceClass" },
                { template: "resource" },
                { paramKey: "id", key: "resourceId" },
              ],
            },
            hidden: () => {
              return this.config.alarmType !== "trap";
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
              return this.config.alarmType !== "trap";
            },
          },
          {
            name: "alarmTime",
            label: "告警时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "duration",
            label: "持续时长",
            width: 150,
            widthFixed: true,
            search: false,
            sortable: false,
          },
          {
            name: "recoverTime",
            label: "恢复时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "recoverReason",
            label: "恢复原因",
            type: "enum",
            options: [
              {
                label: "自动恢复",
                value: "AUTO_RECOVER",
              },
              {
                label: "人工恢复",
                value: "ARTIFICIAL_RECOVER",
              },
              {
                label: "规则更新",
                value: "DETECTOR_UPDATE",
              },
              {
                label: "规则移除",
                value: "DETECTOR_REMOVE",
              },
              {
                label: "规则停用",
                value: "DETECTOR_STOP",
              },
              {
                label: "资源停用",
                value: "RESOURCE_STOP",
              },
              {
                label: "资源删除",
                value: "RESOURCE_DELETED",
              },
            ],
            width: 100,
            widthFixed: true,
          },
        ],
        sort: { column: "alarmTime", order: "desc" },
      },
      page: [],
      isBeeper: false,
      dialogConfirmVisible: false,
      confirmRules: {
        confirmInfo: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      fileCategory: "alarm",
      showTable: true,
      isExport: false
    };
  },
  computed: {},
  created() {
    this.config.resourceId = this.$route.params.resourceId;
    this.config.detectorId = this.$route.params.detectorId && this.$route.params.detectorId == -1? null: this.$route.params.detectorId;
    this.config.alarmType = this.$route.query.alarmType;
    this.excludeAlarmType = this.$route.query.excludeAlarmType;
    if (this.config.alarmType) {
      this.targetTypes = [this.config.alarmType];
    }
    const { treeData } = getTreeData({ targetTypes: this.targetTypes }, this.excludeAlarmType);
    this.treeData = treeData;
    this.initAlarmCount();
  },
  mounted() {
    this.$nextTick(() => {
      const currentNode = this.treeData.find(
        (node) => node.type === this.config.alarmType
      );

      if (currentNode) {
        this.currTreeId = currentNode.id;
      }

      this.$refs.tree.setCurrentKey(this.currTreeId);
    });
  },
  methods: {
    loadPage(config) {
      config = { ...this.config, ...config };
      if(!this.isExport) {
        alarmService.queryAlarmList(config).then((res) => {
          if (res.status == 200) {
            if (res.data.rows && res.data.rows.length > 0) {
              res.data.rows = res.data.rows.map((item) => {
                this.$set(
                  item,
                  "duration",
                  this.__formatDuration(item.alarmTime, item.recoverTime)
                );
  
                if (this.config.alarmType === "syslog") {
                  const alarmValue = tryParse(item.alarmValue);
                  const _content = getString(alarmValue.content);
  
                  item._content = _content;
                }
  
                return item;
              });
            }
            this.page = res.data.rows;
            if (this.config.alarmType == "perf") {
              this.tableConfig.total = res.data.total;
            } else {
              this.tableConfigTrapSyslog.total = res.data.total;
            }
            this.isBeeper = true;
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        });
      } else {
        this.isExport = false
        alarmService.downloadAlarm(config)
      }
    },
    initAlarmCount() {
      return getTreeDataWithCount({ targetTypes: this.targetTypes, resourceId: this.config.resourceId, detectorId: this.config.detectorId, alarmType: this.config.alarmType, excludeAlarmType: this.excludeAlarmType }).then(
        ({ treeData }) => {
          this.treeData = treeData;
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.currTreeId);
          });
        }
      );
    },
    renderContent(h, { node, data }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon">
            <span>
              <span>{data.label}</span>
              <span>&nbsp;({data.count})</span>
            </span>
          </div>
        </div>
      );
    },
    nodeClick(data, node) {
      this.currTreeId = data.id;
      this.config.filters = [];
      if (this.currTreeId < 0) {
        this.config.alarmType = data.type;
      } else {
        this.config.alarmType = node?.parent?.data?.type;
      }
      if (this.config.alarmType == "perf") {
        this.tableConfig.pageNum = 1;
      } else {
        this.tableConfigTrapSyslog.pageNum = 1;
      }
      this.config.alarmStatus =
        this.currTreeId < 0
          ? null
          : this.currTreeId === 1
          ? "ALARM"
          : "RECOVER";
      this.isBeeper = false;
      this.showTable = false;
      this.$nextTick(() => {
        this.showTable = true;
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
    //参数是告警时间，返回的是告警时长
    alarmDuration(time1, time2) {
      let now = Math.floor((time1 - time2) / 1000);
      let h = 0;
      let m = 0;
      let s = 0;
      let d = 0;
      if (now < 60) {
        s = now;
        return s + "秒";
      } else if (now >= 60 && now < 3600) {
        m = Math.floor(now / 60);
        s = now % 60;
        return m + "分" + s + "秒";
      } else if (now >= 3600 && now < 86400) {
        h = Math.floor(now / 3600);
        m = Math.floor((now % 3600) / 60);
        s = now % 60;
        return h + "时" + m + "分" + s + "秒";
      } else {
        d = Math.floor(now / 86400);
        h = Math.floor((now % 86400) / 3600);
        m = Math.floor((now % 3600) / 60);
        s = now % 60;
        return d + "天" + h + "时" + m + "分" + s + "秒";
      }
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
                message: "确认成功",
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
    removeFile() {
      this.confirmForm.fileCode = "";
      this.confirmForm.fileName = "";
    },
    clickTip(msg) {
      this.$message({
        message: msg,
        type: "warning",
      });
      return;
    },
    exportAlarm() {
      this.isExport = true
      this.$refs.table.reloadData()
    }
  },
};
