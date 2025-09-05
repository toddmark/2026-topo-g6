import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";
import { getString, tryParse, getObject } from "@/utils/index";
import { getTreeDataWithCount, getTreeData, getAllKeys } from "./utils/tree";
import { HISTORY } from "./utils/constant";
import AlarmLabel from '@/app/components/alarm/label';
import DebounceUtil from "@/utils/lodash/debounceUtil";
import { deleteAlarm, deleteAllAlarms } from "./utils/request";
import RecoverDialog from "./components/recoverDialog/index.vue";
import { getRecoverDialogCfg } from "./utils/config";
import { getAlarmTypeArray, getAlarmTypeString } from "./utils/index";

export default {
  name: 'alarm',
  components: {
    AlarmLabel,
    RecoverDialog,
  },
  data() {
    const { treeData } = getTreeData();
    return {
      treeData,
      selectedData: null,
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: ""
      },
      config: {
        alarmType: 'perf',
        alarmStatus: null,
        filters: []
      },
      currTreeId: -1,
      currTreeType: 'perf',
      multipleSelection: [],
      tableLoading: false,

      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF" }
          }
        },
        columns: [
          { name: "alarmLabel", label: "告警名称", width: 120, type: "router", router: { name: "alarmDetail", params: "id" }, className: "alarm-label-column" },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          {
            name: "indicatorLabel", label: "指标名称", type: 'template', width: 170, widthFixed: true
          },
          { name: "alarmTime", label: "告警时间", type: Date, width: 170, widthFixed: true },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 170, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM'
            }
          },
          {
            name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width: 100, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM'
            }, hideQuickFilter: true
          }],
        operation: {
          width: 70,
          actions: [
            {
              label: "人工恢复", icon: "&#xe630;", act: this.ensureAlarm, permission: "monitor:alarm:recover", hide: true, validate: (row, index, action) => {
                action.hide = this.isSelectHistoryNode;
                return row.alarmStatus == 'ALARM' ;
              }
            },
            { label: "留言", icon: "&#xe6a4;", act: this.popConfirmAlarm, permission: "monitor:alarm:message" },
            {
              label: "删除",
              icon: "delete",
              act: this.singleDel,
              hide: true,
              validate: (row, index) => {
                return this.isSelectHistoryNode;
              },
            },
          ]
        },
        sort: { column: 'alarmTime', order: 'desc' },
      },
      tableConfigTrapSyslog: {
        selectMode: "multi",
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF" }
          }
        },
        columns: [
          { name: "alarmLabel", label: "告警名称", width: 120, type: "router", router: { name: "alarmDetail", params: "id" }, className: "alarm-label-column" },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          {
            name: "_content", label: "日志内容", width: 150, search: false, hidden: () => {
              return this.currTreeType !== 'syslog'
            }
          },
          {
            name: "resourceLabel", label: "资源名称", width: 100, type: "template", hidden: () => {
              return this.currTreeType !== 'trap'
            }
          },
          {
            name: "theme", label: "主题", type: "template", width: 180, search: false, sortable: false, hidden: () => {
              return this.currTreeType !== 'trap'
            }
          },
          { name: "alarmTime", label: "告警时间", type: Date, width: 170, widthFixed: true },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 170, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM'
            }
          },
          {
            name: "recoverReason", label: "恢复原因", type: 'enum', options: [{
              label: '自动恢复',
              value: 'AUTO_RECOVER'
            }, {
              label: '人工恢复',
              value: 'ARTIFICIAL_RECOVER'
            }, {
              label: '规则更新',
              value: 'DETECTOR_UPDATE'
            }, {
              label: '规则移除',
              value: 'DETECTOR_REMOVE'
            }, {
              label: '规则停用',
              value: 'DETECTOR_STOP'
            }, {
              label: '资源停用',
              value: 'RESOURCE_STOP'
            }, {
              label: '资源删除',
              value: 'RESOURCE_DELETED'
            }], width: 100, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM'
            }
          }],
        operation: {
          width: 70,
          actions: [
            {
              label: "人工恢复", icon: "&#xe630;", act: this.ensureAlarm, permission: "monitor:alarm:recover", validate: (row, index, action) => {
                action.hide = this.isSelectHistoryNode;
                return row.alarmStatus == 'ALARM' ;
              }
            },
            { label: "留言", icon: "&#xe6a4;", act: this.popConfirmAlarm, permission: "monitor:alarm:message" },
            {
              label: "删除",
              icon: "delete",
              act: this.singleDel,
              hide: true,
              validate: (row, index) => {
                return this.isSelectHistoryNode;
              },
            },
          ]
        },
        sort: { column: 'alarmTime', order: 'desc' },
      },
      tableConfigNetstorm: {
        selectMode: "multi",
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF" }
          }
        },
        columns: [
          { name: "alarmLabel", label: "告警规则", width: 120, type: "router", router: { name: "alarmDetail", params: "id" }, className: "alarm-label-column" },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          { name: "alarmTime", label: "告警时间", type: Date, width: 170, widthFixed: true },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 170, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM'
            }
          },
          {
            name: "recoverReason", label: "恢复原因", type: 'enum', options: [{
              label: '自动恢复',
              value: 'AUTO_RECOVER'
            }, {
              label: '人工恢复',
              value: 'ARTIFICIAL_RECOVER'
            }, {
              label: '规则更新',
              value: 'DETECTOR_UPDATE'
            }, {
              label: '规则移除',
              value: 'DETECTOR_REMOVE'
            }, {
              label: '规则停用',
              value: 'DETECTOR_STOP'
            }, {
              label: '资源停用',
              value: 'RESOURCE_STOP'
            }, {
              label: '资源删除',
              value: 'RESOURCE_DELETED'
            }], width: 100, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM'
            }
          },
        ],
        operation: {
          width: 70,
          actions: [
            {
              label: "人工恢复", icon: "&#xe630;", act: this.ensureAlarm, permission: "monitor:alarm:recover", validate: (row, index, action) => {
                action.hide = this.isSelectHistoryNode;
                return row.alarmStatus == 'ALARM' ;
              }
            },
            { label: "留言", icon: "&#xe6a4;", act: this.popConfirmAlarm, permission: "monitor:alarm:message" },
            {
              label: "删除",
              icon: "delete",
              act: this.singleDel,
              hide: true,
              validate: (row, index) => {
                return this.isSelectHistoryNode;
              },
            },
          ]
        },
        sort: { column: 'alarmTime', order: 'desc' },
      },
      tableConfigIp: {
        selectMode: "multi",
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF"}
          }
        },
        columns:[
          { name: "alarmLabel", label: "告警名称", width:120, type:"router", router: {name: "alarmDetail", params: "id"}, className: "alarm-label-column"},
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:100, widthFixed: true},
          { name: "ipAlarmStrategy", label: "IP告警类型", type: 'enum', enum: "ip_alarm_type", width: 120, widthFixed: true},
          { name: "resourceMac", label: "MAC地址", width: 160, widthFixed: true },
          { name: "alarmTime", label: "告警时间", type: Date, width:170, widthFixed: true},
          { name: "duration", label: "持续时长", width:150, widthFixed: true, search: false, sortable: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:170, widthFixed: true, hidden: () => {
            return this.config.alarmStatus == 'ALARM'
          }},
          { name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width:100, widthFixed: true, hidden: () => {
            return this.config.alarmStatus == 'ALARM'
          }, hideQuickFilter: true,},
        ],
        operation:{
          width: 70,
          actions: [
            {
              label: "人工恢复", icon: "&#xe630;", act: this.ensureAlarm, permission: "monitor:alarm:recover", validate: (row, index, action) => {
                action.hide = this.isSelectHistoryNode;
                return row.alarmStatus == 'ALARM' ;
              }
            },
            {label: "留言", icon: "&#xe6a4;", act: this.popConfirmAlarm, permission: "monitor:alarm:message"},
            {
              label: "删除",
              icon: "delete",
              act: this.singleDel,
              hide: true,
              validate: (row, index) => {
                return this.isSelectHistoryNode;
              },
            },
          ]
        },
        sort: { column: 'alarmTime', order: 'desc'},
      },
      page: [],
      isBeeper: false,
      dialogConfirmVisible: false,
      confirmRules: {
        confirmInfo: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      fileCategory: 'alarm',
      showTable: true,
      isExport: false,
      dialogFullExportVisible: false,
      fullExportLoading: false,
      fullExportForm: {
        alarmTypes: this.$$hiteConfig.alarm.config.fullExportAlarmTypes,
        dateTimeRange: null,
      },
      fullExportRules: {
        alarmTypes: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
      dialogTrapBackupFileVisible: false,
      dialogTrapBackupFileLoading: false,
      trapBackupFileTableConfig: {
        selectMode: false,
        height: 407,
        columns:[
          { name: "fileName", label: "文件", width:100},
        ],
        operation:{
          width: 60,
          actions: [
            {name: "export", label: "导出", icon: "&#xe654;", act: this.downloadBackupFile}
          ]
        },
        sort: { column: 'alarmTime', order: 'desc'},
      },
      trapBackupPage: [],
      ensureForm: {
        alarmIds: [],
        delayTime: 0,
        confirmData: {
          confirmInfo: "",
        },
        deleted: false,
      },
      ensureRules: {
        'confirmData.confirmInfo': [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      recoverDialogCfg: getRecoverDialogCfg(),
      dialogEnsureVisible: false,
      dialogDelayAlarmVisible: false,
      delayTimeOptions: [{
        label: "不延迟",
        value: 0
      }, {
        label: "10分钟",
        value: 600
      }, {
        label: "30分钟",
        value: 1800
      }, {
        label: "1小时",
        value: 3600
      }, {
        label: "6小时",
        value: 21600
      }, {
        label: "12小时",
        value: 43200
      }],
      delayAlarmConfig: {
        alarmType: 'perf',
        filters: []
      },
      delayAlarmTableConfig: {
        selectMode: false,
        columns:[
          { name: "alarmLabel", label: "告警名称", width:150, className: "alarm-label-column"},
          { name: "resourceIp", label: "资源管理IP", type: "ip" ,width:150, widthFixed: true},
          { name: "resourceClass", label: "资源类型", type: "meta", width:150, widthFixed: true},
          { name: "resourceLabel", label: "资源名称", width:150},
          { name: "detectorLabel", label: "告警规则名称", width:150},
          { name: "confirmInfo", label: "确认信息", width:150},
          { name: "createdTime", label: "开始时间", type: "Date", width: 170, widthFixed: true, hidden: () => {
            return this.currTreeType === 'storm'
          }},
          { name: "delayTime", label: "结束时间", type: "Date", width: 170, widthFixed: true, hidden: () => {
            return this.currTreeType === 'storm'
          }},
          { name: "createdBy", label: "操作员", width: 90, widthFixed: true},
        ],
        sort: { column: 'alarmTime', order: 'desc'},
      },
      delayAlarmPage: [],
      hasDelayAlarm: false,
      selectAlarmCount: 0,
      delBtnLoading: false, // 清空按钮loading
      debounceUtil: new DebounceUtil(),
      defaultExpandedKeys: getAllKeys(),
    }

  },
  computed: {
    whichTable() {
      return {
        'perf': this.tableConfig,
        'syslog': this.tableConfigTrapSyslog,
        'trap': this.tableConfigTrapSyslog,
        'storm': this.tableConfigNetstorm,
        'ip': this.tableConfigIp,
      }
    },
    isSelectHistoryNode() {
      const selectedData = getObject(this.selectedData);
      return selectedData.tag === HISTORY;
    },
  },
  watch: {
    "$store.state.app.alarmConfirmed": {
      handler(val, oldVal) {
        if (!val) return;

        this.debounceUtil.call(this.refreshAll);
      },
    },
  },
  created() {
    this.debounceUtil.add(this.refreshAll, 1000);
  },
  mounted() {
    this.config.alarmStatus = null
    this.initAlarmCount().then(() => {
      this.detectDelayAlarm()
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.currTreeId);
        const node = this.$refs.tree.getNode(this.currTreeId)
        this.selectAlarmCount = node.data.count
      })
    })
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
  },
  methods: {
    loadPage(config) {
      config.filters = [...config.filters, ...this.config.filters]
      config = { ...this.config, ...config }
      config.alarmType = getAlarmTypeArray({ currType: config.alarmType });

      if(!this.isExport) {
        alarmService.queryAlarmList(config).then(res => {
          if (res.status == 200) {
            if (res.data.rows && res.data.rows.length > 0) {
              res.data.rows = res.data.rows.map(item => {
                this.$set(item, 'duration', this.__formatDuration(item.alarmTime, item.recoverTime))

                if (this.currTreeType === "syslog") {
                  const alarmValue = tryParse(item.alarmValue);
                  const _content = getString(alarmValue.content);

                  item._content = _content;
                }

                return item;
              })
            }
            this.page = res.data.rows
            if (this.currTreeType == 'perf') {
              this.tableConfig.total = res.data.total
            } else if (["trap", "syslog"].includes(this.currTreeType)) {
              this.tableConfigTrapSyslog.total = res.data.total
            } else if (this.currTreeType == 'ip') {
              this.tableConfigIp.total = res.data.total
            } else if (this.currTreeType == 'storm') {
              this.tableConfigNetstorm.total = res.data.total
            }
            this.isBeeper = true
          } else {
            this.$errorTip(res.message)
          }
        })
        .finally(() => {
          this.$store.dispatch("app/setAlarmConfirmed", false);
          this.tableLoading = false;
        });
      } else {
        alarmService.downloadAlarm(config).finally(() => {
          this.isExport = false;
        });
      }
    },
    initAlarmCount() {
      return getTreeDataWithCount().then(({ treeData }) => {
        this.treeData = treeData;
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.currTreeId);
        })
      });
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
      this.selectedData = data;
      this.selectAlarmCount = data.count
      this.currTreeId = data.id
      this.config.filters = []
      if (this.currTreeId < 0) {
        this.currTreeType = data.type
      } else {
        this.currTreeType = node?.parent?.data?.type
      }

      if (this.currTreeType == 'perf') {
        this.tableConfig.pageNum = 1
      } else if (this.currTreeType == 'trap' || this.currTreeType == 'syslog') {
        this.tableConfigTrapSyslog.pageNum = 1
      } else if (this.currTreeType == 'ip') {
        this.tableConfigIp.pageNum = 1
      } else if (this.currTreeType == 'storm') {
        this.tableConfigNetstorm.pageNum = 1
      }

      // 点击历史告警
      if (data.tag === HISTORY) {
        // 历史告警，恢复时间倒序查询
        this.whichTable[this.currTreeType].sort = { column: "recoverTime", order: "desc" }
      } else {
        // 当前告警，告警时间倒序查询
        this.whichTable[this.currTreeType].sort = { column: "alarmTime", order: "desc" }
      }

      this.config.alarmType = this.currTreeType
      this.config.alarmStatus = this.currTreeId < 0 ? null : this.currTreeId%2 === 1 ? 'ALARM' : 'RECOVER'
      this.isBeeper = false
      this.showTable = false
      this.detectDelayAlarm()
      this.$nextTick(() => {
        this.showTable = true
      })

      this.tableLoading = true;
    },
    nodeExpand(data, node, comp) {
      this.defaultExpandedKeys.push(data.id);
    },
    nodeCollapse(data, node, comp) {
      this.defaultExpandedKeys = this.defaultExpandedKeys.filter(
        (key) => key !== data.id
      );
    },
    refreshDuration() {
      if (this.page && this.page.length > 0) {
        this.page.forEach(item => {
          this.$set(item, 'duration', this.__formatDuration(item.alarmTime, item.recoverTime))
        })
      }
    },
    getConfirmStatusColor(status) {
      if (status == "2") {
        return ""
      } else {
        return "#339F28"
      }
    },
    popConfirmAlarm({ id }) {
      this.confirmForm.alarmId = id
      this.confirmForm.confirmInfo = ""
      this.confirmForm.fileCode = ""
      this.confirmForm.fileName = ""
      this.dialogConfirmVisible = true
    },
    confirmAlarm() {
      this.$refs.confirmForm.validate(async (valid) => {
        if (valid) {
          if (this.confirmForm.fileCode) {
            await fileService.confirmUpload(this.confirmForm.fileCode)
          }
          alarmService.confirmAlarm(this.confirmForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '留言成功',
                type: 'success',
              });
              this.dialogConfirmVisible = false
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          return false
        }
      })
    },
    closeEnsure() {
      this.dialogEnsureVisible = false
      this.ensureForm.alarmIds = []
      this.ensureForm.delayTime = 0
      this.ensureForm.confirmData.confirmInfo = ""
      this.ensureForm.deleted = false;
    },
    ensureAlarm({ id }) {
      this.ensureForm.alarmIds = [id]
      this.dialogEnsureVisible = true
    },
    batchEnsureAlarm() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量确认',
          type: 'warning'
        });
        return
      }
      selection = selection.filter(sele => sele.alarmStatus == 'ALARM')
      if(selection.length == 0) {
        this.$message({
          message: '选择的记录都是已恢复状态，不能批量确认',
          type: 'warning'
        });
        return
      }
      this.ensureForm.alarmIds = selection.map(item => item.id)
      this.dialogEnsureVisible = true
    },
    confirmEnsureAlarm() {
      this.$refs.ensureForm.validate(valid => {
        if(valid) {
          const params = JSON.parse(JSON.stringify(this.ensureForm))
          if(this.currTreeType === 'storm') {
            Reflect.deleteProperty(params, 'delayTime')
          } else {
            params.delayTime = params.delayTime <= 0? null: params.delayTime
          }

          // 如果恢复后删除，那么确认信息为空，因为都已经删除了，确认信息没有用了
          if (params.deleted) {
            params.confirmData.confirmInfo = "";
          } else {
            const delayLabel = this.delayTimeOptions.find(item => item.value === this.ensureForm.delayTime).label;

            // 如果延迟时间是0，修改前缀
            if (this.ensureForm.delayTime === 0) {
              params.confirmData.confirmInfo += '[再次告警：' + delayLabel + ']'
            } else {
              params.confirmData.confirmInfo += '[告警延迟' + delayLabel + ']'
            }
          }

          alarmService.ensureDelayAlarm(params).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '确认成功',
                type: 'success',
              });
              this.$store.dispatch("app/setAlarmConfirmed", true);
              this.closeEnsure()
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          return false
        }
      })
    },
    openRecoverDialog(args = {}) {
      const { ids, tip, recoverAll = false, alarmType } = args;
      const defaultTip = this.recoverDialogCfg.tip;
      this.recoverDialogCfg.visible = true;
      this.recoverDialogCfg.ids = ids;
      this.recoverDialogCfg.tip = tip || defaultTip;
      this.recoverDialogCfg.recoverAll = recoverAll;
      this.recoverDialogCfg.alarmType = alarmType;
    },
    closeRecoverDialog() {
      this.recoverDialogCfg = getRecoverDialogCfg();
    },
    recoverDialogSuccess() {
      this.$store.dispatch("app/setAlarmConfirmed", true);
    },
    uploadFile() {
      this.$refs.fileInput.click()
    },
    fileChange(e) {
      const file = e.target.files[0]
      if (file) {
        const mb = file.size / (1024 * 1024)
        if (mb > 5) {
          this.$message({
            message: '文件不能超过5M，请重新上传！',
            type: 'warning'
          });
          return
        }
        const formData = new FormData()
        formData.append('file', file)
        fileService.upload(formData, this.fileCategory).then(res => {
          if (res.status == 200) {
            this.confirmForm.fileCode = res.data
            const pos = this.$refs.fileInput.value.lastIndexOf("\\")
            this.confirmForm.fileName = this.$refs.fileInput.value.substring(pos + 1)
          } else {
            this.$errorTip(res.message)
          }
        })
      }
    },
    removeFile() {
      this.$refs.fileInput.value = ""
      this.confirmForm.fileCode = ""
      this.confirmForm.fileName = ""
    },
    clickTip(msg) {
      this.$message({
        message: msg,
        type: 'warning'
      });
      return
    },
    async handleTrapResourceClick(rowData) {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      const { resourceId } = rowData.row;

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: resourceId,
      });

      if (resourceStatus === "exist") {
        this.$toPage({name: 'performanceDetail', params:{meta: rowData.row.resourceClass, template: 'resource', id: rowData.row.resourceId}});
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    async exportAlarm() {
      const currTableConfig = this.whichTable[this.currTreeType];

      if (currTableConfig.total > 10000) {
        const { action } = await this.$commonHiteConfirm({ text: "最多导出10000条数据，确认导出吗?" });
        if (action === "cancel") return;
      }
      this.isExport = true
      this.reloadTable();
    },
    fullExportAlarm() {
      this.dialogFullExportVisible = true
    },
    closeFullExportDialog() {
      this.fullExportForm.alarmTypes = this.$$hiteConfig.alarm.config.fullExportAlarmTypes
      this.fullExportForm.dateTimeRange = null
      this.dialogFullExportVisible = false
    },
    confirmFullExport() {
      this.$refs.fullExportForm.validate(valid => {
        if(valid) {
          this.fullExportLoading = true
          const model = {
            filters: [
               {
                 column: "alarmType",
                 comparison: "IN",
                 condition: "AND",
                 params: this.fullExportForm.alarmTypes,
                 type: "STRING"
               }
             ],
             pageNum: 1,
             pageSize: 100000,
             sort: {
               column: "alarmTime",
               order: "desc",
               type: "DATETIME"
             }
           }
          let beginTime = null
          let endTime = null
          if(this.fullExportForm.dateTimeRange && this.fullExportForm.dateTimeRange.length > 0) {
            beginTime = new Date(this.fullExportForm.dateTimeRange[0]).getTime()
            endTime = new Date(this.fullExportForm.dateTimeRange[1]).getTime()
          }
          if(beginTime && endTime) {
            const params = this.__formatTime(beginTime, 'yyyy-MM-DD HH:mm:ss') + ',' + this.__formatTime(endTime, 'yyyy-MM-DD HH:mm:ss')
            model.filters.push({
              column: "alarmTime",
              comparison: "BT",
              params: params,
              condition: "AND",
              type: "Date"
            })
          }
          alarmService.downloadAlarm(model, true).finally(() => {
            this.fullExportLoading = false
            this.closeFullExportDialog()
          })
        } else {
          return false
        }
      })
    },
    openTrapBackupList() {
      this.dialogTrapBackupFileVisible = true
      this.dialogTrapBackupFileLoading = true
      alarmService.getTrapBackupList().then(res => {
        if (res.status === 200) {
          this.trapBackupPage = res.data.map(value => ({fileName: value}))
          this.dialogTrapBackupFileLoading = false
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    closeTrapBackupList() {
      this.dialogTrapBackupFileVisible = false
      this.dialogTrapBackupFileLoading = false
      this.trapBackupPage = []
    },
    downloadBackupFile({fileName}) {
      let index = fileName.indexOf('.')
      if(index >= 0) {
        fileName = fileName.slice(0, index)
      }
      this.dialogTrapBackupFileLoading = true
      alarmService.downloadTrapAlarmFile(fileName).finally(() => {
        this.dialogTrapBackupFileLoading = false
      })
    },
    detectDelayAlarm() {
      const alarmType = getAlarmTypeArray({ currType: this.currTreeType });

      const config = {
        alarmType,
        filters: [
          this.__newFilter({
            column: 'valid',
            comparison: 'EQ',
            params: true,
            condition: 'AND'
          })
        ],
        pageNum: 1,
        pageSize: 1
      }

      alarmService.queryAlarmDealyList(config).then(res => {
        if (res.status == 200) {
          if(res.data.rows && res.data.rows.length > 0) {
            this.hasDelayAlarm = true
          } else {
            this.hasDelayAlarm = false
          }
        } else {
          this.hasDelayAlarm = false
        }
      }).catch(() => {
        this.hasDelayAlarm = false
      })
      if(this.dialogDelayAlarmVisible) {
        this.$refs.delayAlarmTable.reloadData()
      }
    },
    openDelayAlarm() {
      this.dialogDelayAlarmVisible = true
    },
    closeDelayAlarmDialog() {
      this.dialogDelayAlarmVisible = false
    },
    loadDelayAlarmPage(config) {
      this.delayAlarmConfig.filters = [
        this.__newFilter({
          column: 'valid',
          comparison: 'EQ',
          params: true,
          condition: 'AND'
        })
      ]
      config.filters = [...config.filters, ...this.delayAlarmConfig.filters]

      const alarmType = getAlarmTypeArray({ currType: this.currTreeType });
      config.alarmType = alarmType

      alarmService.queryAlarmDealyList(config).then(res => {
        if (res.status == 200) {
          this.delayAlarmPage = res.data.rows
          this.delayAlarmTableConfig.total = res.data.total
          this.isBeeper = true
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    allRecover() {
      this.openRecoverDialog({
        alarmType: this.currTreeType,
        recoverAll: true,
        tip: "确认全部恢复吗?",
      });
    },
    refreshAll() {
      this.initAlarmCount();
      this.reloadTable();
    },
    reloadTable() {
      this.$refs.table.reloadData();
    },
    async deleteAlarm(ids) {
      const { action } = await this.$commonHiteConfirm({ text: "确认删除吗?" });
      if (action === "cancel") return;

      const { success, data, message } = await deleteAlarm({ ids });

      if (success) {
        this.$deleteInfo(data);
        this.reloadTable();
      } else {
        this.$errorTip(`删除失败:${message}`);
      }
    },
    singleDel(row) {
      this.deleteAlarm([row.id]);
    },
    async batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.deleteAlarm(selection.map((item) => item.id));
    },
    async delAll() {
      const { action } = await this.$commonHiteConfirm({ text: "确认清空吗?" });
      if (action === "cancel") return;

      const alarmType = getAlarmTypeString({ currType: this.currTreeType });

      this.delBtnLoading = true;
      const { success, data, message } = await deleteAllAlarms({ alarmType });
      this.delBtnLoading = false;

      if (success) {
        this.$deleteInfo(data);
        this.reloadTable();
      } else {
        this.$errorTip(`删除失败:${message}`);
      }
    },
  },
};
