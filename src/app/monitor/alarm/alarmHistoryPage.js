import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";
import formDataService from "@/api/form/formDataService.js";
import { getString, tryParse } from "@/utils/index";
import { getTreeDataWithCount, getTreeData } from "./utils/tree";
import AlarmLabel from '@/app/components/alarm/label';
import { getAlarmTypeArray } from "./utils/index";
// setAlarmLevelRingConifg

export default {
  name: "alarmHistoryPage",
  components: {
    AlarmLabel
  },
  data() {
    return {
      treeData: [],
      firstCurrCount: null,
      targetTypes: null,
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
      alarmTimeLineConfig: {
        condition: "AND", filters: []
      },
      currTreeId: -1,
      currTreeType: 'perf',
      multipleSelection: [],
      tableConfig: {
        selectMode: false,
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF" }
          }
        },
        columns: [
          { name: "alarmLabel", label: "告警名称", width: 120, type: "router", router: { name: "alarmDetail", params: "id" } },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          {
            name: "indicatorLabel", label: "指标名称", type: 'template', width: 100, search: false,
          },
          { name: "alarmTime", label: "告警时间", type: Date, width: 170, widthFixed: true },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 170, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM' || this.source == 'alarmStatistic'
            }
          },
          {
            name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width: 100, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM' || this.source == 'alarmStatistic'
            }
          }],
        sort: { column: 'alarmTime', order: 'desc' },
      },
      tableConfigTrapSyslog: {
        selectMode: false,
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF" }
          }
        },
        columns: [
          { name: "alarmLabel", label: "告警名称", width: 120, type: "router", router: { name: "alarmDetail", params: "id" } },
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
              return this.config.alarmStatus == 'ALARM' || this.source == 'alarmStatistic'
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
              return this.config.alarmStatus == 'ALARM' || this.source == 'alarmStatistic'
            }
          }],
        sort: { column: 'alarmTime', order: 'desc' },
      },
      tableConfigNetstorm: {
        selectMode: false,
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF" }
          }
        },
        columns: [
          { name: "alarmLabel", label: "告警规则", width: 120, type: "router", router: { name: "alarmDetail", params: "id" } },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          { name: "alarmTime", label: "告警时间", type: Date, width: 170, widthFixed: true },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 170, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM' || this.source == 'alarmStatistic'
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
              return this.config.alarmStatus == 'ALARM' || this.source == 'alarmStatistic'
            }
          },
        ],
        sort: { column: 'alarmTime', order: 'desc' },
      },
      tableConfigIp: {
        selectMode: false,
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF" }
          }
        },
        columns: [
          { name: "alarmLabel", label: "告警名称", width: 120, type: "router", router: { name: "alarmDetail", params: "id" } },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          { name: "resourceMac", label: "MAC地址", width: 100 },
          { name: "alarmTime", label: "告警时间", type: Date, width: 170, widthFixed: true },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 170, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM' || this.source == 'alarmStatistic'
            }
          },
          {
            name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width: 100, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM' || this.source == 'alarmStatistic'
            }
          },
        ],
        sort: { column: 'alarmTime', order: 'desc' },
      },
      page: [],
      isBeeper: false,
      dialogConfirmVisible: false,
      confirmRules: {
        confirmInfo: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      fileCategory: "alarm",
      showTable: true,
      isExport: false,
      source: '',
      onlyAlarmOrHistory: null, // 节点数只显示实时还是历史告警，默认null，都显示
      hasTriggedActivated: false, // 是否触发过acticated生命周期函数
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
      alarmLevelRingConfig: null,
    };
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
  },
  watch: {
    $route(to, from) {
      this.isExport = false
      this.initQueryCondition().then(() => {
        this.initTreeSelected()
        this.$refs.table.reloadData()
      })
    }
  },
  activated() {
    if (!this.hasTriggedActivated) { //首次触发activated生命周期，不查询列表
      this.hasTriggedActivated = true
    } else {
      this.isExport = false
      this.initQueryCondition().then(() => {
        this.initTreeSelected()
        this.$refs.table.reloadData()
      })
    }
  },
  created() {
    this.showTable = false
    this.initQueryCondition().then(() => {
      this.initTreeSelected()
      this.showTable = true
    })
  },
  methods: {
    initTreeSelected() {
      if (this.source == 'offline_alarm') {
        this.currTreeType = 'perf'
        this.currTreeId = 11
      } else if (this.firstCurrCount) {
        if (this.firstCurrCount === 'perfCurrCount') {
          this.currTreeType = 'perf'
          this.currTreeId = 11
        } else if (this.firstCurrCount === 'netStormCurrCount') {
          this.currTreeType = 'storm'
          this.currTreeId = 21
        } else if (this.firstCurrCount === 'trapCurrCount') {
          this.currTreeType = 'trap'
          this.currTreeId = 31
        } else if (this.firstCurrCount === 'syslogCurrCount') {
          this.currTreeType = 'syslog'
          this.currTreeId = 41
        } else if (this.firstCurrCount === 'ipCurrCount') {
          this.currTreeType = 'ip'
          this.currTreeId = 51
        }
      } else {
        this.currTreeType = this.treeData[0].type
        this.currTreeId = this.treeData[0].id
      }
      this.config.alarmType = this.currTreeType
      this.config.alarmStatus = this.currTreeId < 0 ? null : this.currTreeId % 2 === 1 ? 'ALARM' : 'RECOVER'
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.currTreeId);
      })
    },
    addMeta(meta, metaArr) {
      metaArr.push(meta)
      const res = this.__getMetaClass(meta)
      if (res && res.children && res.children.length > 0) {
        res.children.forEach(child => {
          this.addMeta(child.name, metaArr)
        })
      }
    },
    loadPage(config) {
      config = { ...this.config, ...config }
      const model = JSON.parse(JSON.stringify(config));
      model.filters = this.__andFilters(model.filters, this.alarmTimeLineConfig.filters)
      model.alarmType = getAlarmTypeArray({ currType: model.alarmType, isJoinOffline: this.$route.query.isJoinOffline });

      if (!this.isExport) {
        alarmService.queryAlarmList(model).then((res) => {
          if (res.status == 200) {
            if (res.data.rows && res.data.rows.length > 0) {
              res.data.rows = res.data.rows.map((item) => {
                this.$set(
                  item,
                  "duration",
                  this.__formatDuration(item.alarmTime, item.recoverTime)
                );

                if (this.currTreeType === "syslog") {
                  const alarmValue = tryParse(item.alarmValue);
                  const _content = getString(alarmValue.content);

                  item._content = _content;
                }

                return item;
              });
            }
            this.page = res.data.rows;
            if (this.currTreeType == 'perf') {
              this.tableConfig.total = res.data.total
            } else if (["trap", "syslog"].includes(this.currTreeType)) {
              this.tableConfigTrapSyslog.total = res.data.total
            } else if (this.currTreeType == 'ip') {
              this.tableConfigIp.total = res.data.total
            } else if (this.currTreeType == 'storm') {
              this.tableConfigNetstorm.total = res.data.total
            }
            this.isBeeper = true;
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        });
      } else {
        this.isExport = false
        if (this.source == 'offline_alarm') {
          alarmService.downloadAlarm(model, false, true)
        } else {
          alarmService.downloadAlarm(model)
        }
      }
    },
    initAlarmCount(params) {
      return getTreeDataWithCount({
        targetTypes: this.targetTypes,
        excludeAlarmType: this.excludeAlarmType,
        onlyAlarmOrHistory: this.onlyAlarmOrHistory,
        params,
        isJoinOffline: this.$route.query.isJoinOffline,
      }).then(({ treeData, firstCurrCount }) => {
        this.treeData = treeData;
        this.firstCurrCount = firstCurrCount;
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
      this.currTreeId = data.id;
      this.config.filters = [];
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
      this.config.alarmType = this.currTreeType
      this.config.alarmStatus = this.currTreeId < 0 ? null : this.currTreeId % 2 === 1 ? 'ALARM' : 'RECOVER'
      this.isBeeper = false;
      this.showTable = false;
      this.$nextTick(() => {
        this.showTable = true;
      });
    },
    refreshDuration() {
      if (this.page && this.page.length > 0) {
        this.page.forEach((item) => {
          this.$set(
            item,
            "duration",
            this.__formatDuration(item.alarmTime, item.recoverTime)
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
    removeFile() {
      this.$refs.fileInput.value = ""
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
    async handleTrapResourceClick(data) {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      const { resourceId } = data.row;

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: resourceId,
      });

      if (resourceStatus === "exist") {
        this.$toPage({ name: 'resourceView', params: { meta: data.row.resourceClass, template: 'resource', id: data.row.resourceId } });
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    exportAlarm() {
      this.isExport = true
      this.$refs.table.reloadData()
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
        if (valid) {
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
          if (this.fullExportForm.dateTimeRange && this.fullExportForm.dateTimeRange.length > 0) {
            beginTime = new Date(this.fullExportForm.dateTimeRange[0]).getTime()
            endTime = new Date(this.fullExportForm.dateTimeRange[1]).getTime()
          }
          if (beginTime && endTime) {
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
    initQueryCondition() {
      return new Promise((resolve, reject) => {
        this.source = this.$route.query.source
        this.alarmTimeLineConfig = { condition: "AND", filters: [] }
        if (this.source == 'timeline') { // 如果是实时告警跳过来的，勾选了最近几小时没有勾选告警等级，则只过滤最近几小时
          if (this.$route.query.alarmLevel != null && this.$route.query.alarmLevel !== '') {
            const alarmLevelFilter = [
              this.__newFilter({ column: 'alarmStatus', comparison: 'EQ', params: 'ALARM', condition: 'AND' })
            ]

            if ((this.$route.query.resourceId != null && this.$route.query.resourceId != -1) || (this.$route.query.resourceClass != null && this.$route.query.resourceClass !== '')) {
              const resourceFilter = []
              if (this.$route.query.resourceId != null && this.$route.query.resourceId != -1) {
                resourceFilter.push(
                  this.__newFilter({ column: 'resourceId', comparison: 'IN', params: this.$route.query.resourceId.split(',').map(ri => parseInt(ri)), condition: 'OR' })
                )
              }
              if (this.$route.query.resourceClass != null && this.$route.query.resourceClass !== '') {
                const metaArr = []
                const metas = this.$route.query.resourceClass.split(',')
                metas.forEach(meta => {
                  this.addMeta(meta, metaArr)
                })
                resourceFilter.push(
                  this.__newFilter({ column: 'resourceClass', comparison: 'IN', params: metaArr, condition: 'OR' })
                )
              }
              const filters = { condition: "AND", filters: resourceFilter }
              alarmLevelFilter.push(filters)
            }
            if (this.$route.query.alarmType != null && this.$route.query.alarmType !== '') {
              alarmLevelFilter.push(this.__newFilter({ column: 'alarmType', comparison: 'IN', params: this.$route.query.alarmType.split(','), condition: 'AND' }))
            }
            if (this.$route.query.alarmLevel != null && this.$route.query.alarmLevel !== '') {
              alarmLevelFilter.push(this.__newFilter({ column: 'alarmLevel', comparison: 'IN', params: this.$route.query.alarmLevel.split(','), condition: 'AND' }))
            }
            this.alarmTimeLineConfig.filters = this.__andFilters(alarmLevelFilter, this.alarmTimeLineConfig.filters, 'OR')
          }
          if (this.$route.query.recentRecoverInterval != null) {
            const startTime = new Date().getTime() - this.$route.query.recentRecoverInterval * 3600000
            const formatStartTime = this.__formatTime(startTime)
            const recentRecoverIntervalFilter = [
              this.__newFilter({ column: 'recoverTime', comparison: 'GE', params: formatStartTime, condition: 'AND' }),
              this.__newFilter({ column: 'alarmStatus', comparison: 'EQ', params: 'RECOVER', condition: 'AND' }),
            ]
            if ((this.$route.query.resourceId != null && this.$route.query.resourceId != -1) || (this.$route.query.resourceClass != null && this.$route.query.resourceClass !== '')) {
              const resourceFilter = []
              if (this.$route.query.resourceId != null && this.$route.query.resourceId != -1) {
                resourceFilter.push(
                  this.__newFilter({ column: 'resourceId', comparison: 'IN', params: this.$route.query.resourceId.split(',').map(ri => parseInt(ri)), condition: 'OR' })
                )
              }
              if (this.$route.query.resourceClass != null && this.$route.query.resourceClass !== '') {
                const metaArr = []
                const metas = this.$route.query.resourceClass.split(',')
                metas.forEach(meta => {
                  this.addMeta(meta, metaArr)
                })
                resourceFilter.push(
                  this.__newFilter({ column: 'resourceClass', comparison: 'IN', params: metaArr, condition: 'OR' })
                )
              }
              const filters = { condition: "AND", filters: resourceFilter }
              recentRecoverIntervalFilter.push(filters)
            }
            if (this.$route.query.alarmType != null && this.$route.query.alarmType !== '') {
              recentRecoverIntervalFilter.push(this.__newFilter({ column: 'alarmType', comparison: 'IN', params: this.$route.query.alarmType.split(','), condition: 'AND' }))
            }
            this.alarmTimeLineConfig.filters = this.__andFilters(recentRecoverIntervalFilter, this.alarmTimeLineConfig.filters, 'OR')
          }
          if (this.$route.query.alarmType != null && this.$route.query.alarmType !== '') {
            this.targetTypes = this.$route.query.alarmType.split(',')
          } else {
            this.targetTypes = null
          }
        } else if (this.source == 'topo') { // 从拓扑图跳过来
          if (this.$route.query.resourceId != null && this.$route.query.resourceId != -1) {
            this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'resourceId', comparison: 'EQ', params: this.$route.query.resourceId, condition: 'AND' }))
          }
          if (this.$route.query.excludeAlarmType != null) {
            this.excludeAlarmType = this.$route.query.excludeAlarmType;
          }
          this.targetTypes = null
        } else if (this.source == 'alarmDetail') { // 从告警详情页的鱼骨图跳过来
          if (this.$route.query.resourceId != null && this.$route.query.resourceId != -1) {
            this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'resourceId', comparison: 'EQ', params: this.$route.query.resourceId, condition: 'AND' }))
          }
          if (this.$route.query.resourceIp != null && this.$route.query.resourceIp !== '') {
            this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'resourceIp', comparison: 'EQ', params: this.$route.query.resourceIp, condition: 'AND' }))
          }
          if (this.$route.query.detectorId != null && this.$route.query.detectorId != -1) {
            this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'detectorId', comparison: 'EQ', params: this.$route.query.detectorId, condition: 'AND' }))
          }
          if (this.$route.query.alarmType != null && this.$route.query.alarmType !== '') {
            this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'alarmType', comparison: 'EQ', params: this.$route.query.alarmType, condition: 'AND' }))
            this.targetTypes = [this.$route.query.alarmType];
          } else {
            this.targetTypes = null
          }
          if (this.$route.query.isOffAlarm != null && this.$route.query.isOffAlarm !== '' && this.$route.query.alarmType != null && this.$route.query.alarmType == 'perf') {
            const isOffAlarm = this.$route.query.isOffAlarm == 'true' ? true : this.$route.query.isOffAlarm == 'false' ? false : Boolean(this.$route.query.isOffAlarm)
            if (isOffAlarm) {
              this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'indicatorId', comparison: 'EQ', params: -1, condition: 'AND' }))
            } else {
              this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'indicatorId', comparison: 'NE', params: -1, condition: 'AND' }))
            }
          }
        } else if (this.source == 'offline_alarm') { // 从设备离线时长分段监测跳过来
          this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'indicatorId', comparison: 'EQ', params: -1, condition: 'AND' })) // 离线告警
          this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'alarmType', comparison: 'EQ', params: 'perf', condition: 'AND' }))
          this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'alarmStatus', comparison: 'EQ', params: 'ALARM', condition: 'AND' }))
          if (this.$route.query.resourceId != null && this.$route.query.resourceId != -1) {
            this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'resourceId', comparison: 'IN', params: this.$route.query.resourceId.split(',').map(ri => parseInt(ri)), condition: 'AND' }))
          }
          if (this.$route.query.alarmLevel != null && this.$route.query.alarmLevel !== '') {
            this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'alarmLevel', comparison: 'IN', params: this.$route.query.alarmLevel.split(','), condition: 'AND' }))
          }
          if (this.$route.query.hours != null && this.$route.query.hours !== '') {
            const alarmTime = new Date().getTime() - parseInt(this.$route.query.hours) * 60 * 60 * 1000
            const formatStartTime = this.__formatTime(alarmTime)
            this.alarmTimeLineConfig.filters.push(this.__newFilter({ column: 'alarmTime', comparison: 'LE', params: formatStartTime, condition: 'AND' }))
          }
          this.targetTypes = ['perf'];
          this.onlyAlarmOrHistory = 'ALARM'
        } else if (this.source == 'alarmStatistic') { // 从导航栏右上角的告警按钮跳过来
          this.alarmTimeLineConfig.filters.push(
            this.__newFilter({
              column: 'alarmStatus',
              comparison: 'EQ',
              params: 'ALARM',
              condition: 'AND'
            })
          )

          const alarmLevelRingConfig = this.$route.params.alarmLevelRingConfig || window.sessionStorage.getItem('alarmLevelRingConfig');
          if (alarmLevelRingConfig) {
            window.sessionStorage.setItem('alarmLevelRingConfig', alarmLevelRingConfig);
            this.alarmTimeLineConfig.filters.push(
              this.__newFilter({
                column: 'alarmLevel',
                comparison: 'GE',
                params: alarmLevelRingConfig,
                condition: 'AND'
              })
            )
          }

          this.onlyAlarmOrHistory = 'ALARM'
          this.targetTypes = null
        } else {
          this.onlyAlarmOrHistory = null;

          if (this.$route.query.resourceId != null && this.$route.query.resourceId != -1) {
            this.config.resourceId = this.$route.query.resourceId;
          }
          if (this.$route.query.detectorId != null && this.$route.query.detectorId != -1) {
            this.config.detectorId = this.$route.query.detectorId;
          }
          if (this.$route.query.alarmType != null && this.$route.query.alarmType !== '') {
            this.config.alarmType = this.$route.query.alarmType;
          }
          if (this.$route.query.excludeAlarmType != null) {
            this.excludeAlarmType = this.$route.query.excludeAlarmType;
          }
          if (this.$route.query.filters) {
            this.alarmTimeLineConfig.filters = this.__andFilters(JSON.parse(this.$route.query.filters), this.alarmTimeLineConfig.filters, 'AND')
          }
          if (this.config.alarmType) {
            this.targetTypes = [this.config.alarmType];
          } else {
            this.targetTypes = null
          }
        }
        const { treeData } = getTreeData({ targetTypes: this.targetTypes, excludeAlarmType: this.excludeAlarmType, onlyAlarmOrHistory: this.onlyAlarmOrHistory });
        this.treeData = treeData;
        this.initAlarmCount(this.alarmTimeLineConfig).then(() => {
          resolve()
        }).catch(() => {
          reject()
        })
      })
    },
    refreshTreeOrTable() {
      this.initAlarmCount(this.alarmTimeLineConfig)
    }
  },
};
