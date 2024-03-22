import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";
import formDataService from "@/api/form/formDataService.js";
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
          { name: "alarmLabel", label: "告警名称", width: 100, type: "router", router: { name: "alarmDetail", params: "id" } },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          {
            name: "indicatorLabel", label: "指标名称", type: 'template', width: 100, hidden: () => {
              return this.currTreeType !== 'perf'
            }
          },
          {
            name: "_content", label: "日志内容", search: false, hidden: () => {
              return this.currTreeType !== 'syslog'
            }
          },
          {
            name: "resourceLabel", label: "资源名称", width: 120, type: "router", router: { name: "resourceShow", params: [{ paramKey: 'meta', key: "resourceClass" }, { template: "resource" }, { paramKey: 'id', key: "resourceId" }] }, hidden: () => {
              return this.currTreeType !== 'trap'
            }
          },
          {
            name: "theme", label: "主题", type: "template", width: 180, search: false, sortable: false, hidden: () => {
              return this.currTreeType !== 'trap'
            }
          },
          { name: "alarmTime", label: "告警时间", type: Date, width: 180, widthFixed: true },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 180, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM'
            }
          },
          {
            name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width: 100, widthFixed: true, hidden: () => {
              return this.config.alarmStatus == 'ALARM'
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
          { name: "alarmLabel", label: "告警名称", width: 100, type: "router", router: { name: "alarmDetail", params: "id" } },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          {
            name: "indicatorLabel", label: "指标名称", type: 'template', width: 100, hidden: () => {
              return this.currTreeType !== 'perf'
            }
          },
          {
            name: "_content", label: "日志内容", search: false, hidden: () => {
              return this.currTreeType !== 'syslog'
            }
          },
          {
            name: "resourceLabel", label: "资源名称", width: 120, type: "template", hidden: () => {
              return this.currTreeType !== 'trap'
            }
          },
          {
            name: "theme", label: "主题", type: "template", width: 180, search: false, sortable: false, hidden: () => {
              return this.currTreeType !== 'trap'
            }
          },
          { name: "alarmTime", label: "告警时间", type: Date, width: 180, widthFixed: true },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 180, widthFixed: true, hidden: () => {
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
          { name: "alarmLabel", label: "告警规则", width: 200, type: "router", router: { name: "alarmDetail", params: "id" } },
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width: 100, widthFixed: true },
          { name: "alarmTime", label: "告警时间", type: Date, width: 380, widthFixed: true },
          { name: "duration", label: "持续时长", width: 350, widthFixed: true, search: false, sortable: false },
          {
            name: "recoverTime", label: "恢复时间", type: Date, width: 180, widthFixed: true, hidden: () => {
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
        sort: { column: 'alarmTime', order: 'desc' },
      },
      tableConfigIp: {
        selectMode: false,
        refresh: {
          topics: "alarm_change"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'resourceLabel' || column.property == 'detectorLabel') {
            return { color: "#18AFFF"}
          }
        },
        columns:[
          { name: "alarmLabel", label: "告警名称", width:100, type:"router", router: {name: "alarmDetail", params: "id"}},
          { name: "alarmLevel", label: "告警等级", type: 'template', enum: "monitor_detector_level", width:100, widthFixed: true},
          { name: "resourceMac", label: "MAC地址", width:100 },
          { name: "alarmTime", label: "告警时间", type: Date, width:180, widthFixed: true},
          { name: "duration", label: "持续时长", width:150, widthFixed: true, search: false, sortable: false },
          { name: "recoverTime", label: "恢复时间", type: Date, width:180, widthFixed: true, hidden: () => {
            return this.config.alarmStatus == 'ALARM'
          }},
          { name: "recoverReason", label: "恢复原因", type: 'enum', enum: "alarm_recover_reason", width:100, widthFixed: true, hidden: () => {
            return this.config.alarmStatus == 'ALARM'
          }},
        ],
        sort: { column: 'alarmTime', order: 'desc'},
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
      queryCondition: {}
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
    queryConditionText() {
      let str = ''
      for(const [key, value] of Object.entries(this.queryCondition)) {
        if(key != 'recentRecoverInterval') {
          str += key + ':' + value + ' '
        } else {
          str += '近' + value+ 'h恢复' + ' '
        }
      }
      return str
    }
  },
  activated() {
    this.isExport = false
    this.initQueryCondition()
    this.$refs.table.reloadData()
  },
  created() {
    this.initQueryCondition()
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
    addMeta(meta, metaArr) {
      metaArr.push(meta)
      const res = this.__getMetaClass(meta)
      if(res && res.children && res.children.length > 0) {
        res.children.forEach(child => {
          this.addMeta(child, metaArr)
        })
      }
    },
    loadPage(config) {
      config = { ...this.config, ...config }
      const model = JSON.parse(JSON.stringify(config));
      if(this.source == 'timeline') {
        if(this.$route.query.alarmLevel != null && this.$route.query.alarmLevel !== '') {
          const alarmLevelFilter = [
            this.__newFilter('alarmStatus', 'EQ', 'ALARM', 'AND')
          ]

          if(this.queryCondition.resourceId != null || this.queryCondition.resourceClass != null) {
            const resourceFilter = []
            if(this.queryCondition.resourceId != null) {
              resourceFilter.push(
                this.__newFilter('resourceId', 'IN', this.queryCondition.resourceId.split(',').map(ri => parseInt(ri)), 'OR')
              )
            }
            if(this.queryCondition.resourceClass != null) {
              const metaArr = []
              const metas = this.queryCondition.resourceClass.split(',')
              metas.forEach(meta => {
                this.addMeta(meta, metaArr)
              })
              resourceFilter.push(
                this.__newFilter('resourceClass', 'IN', metaArr, 'OR')
              )
            }
            const filters = { condition: "AND", filters: resourceFilter }
            alarmLevelFilter.push(filters)
          }
          if(this.queryCondition.alarmType != null) {
            alarmLevelFilter.push(this.__newFilter('alarmType', 'IN', this.queryCondition.alarmType.split(','), 'AND'))
          }
          if(this.queryCondition.alarmLevel != null && this.queryCondition.alarmLevel.split(',').length > 0) {
            alarmLevelFilter.push(this.__newFilter('alarmLevel', 'IN', this.queryCondition.alarmLevel.split(','), 'AND'))         
          }
          model.filters = this.__andFilters(alarmLevelFilter, model.filters, 'OR')
        }
        if(this.queryCondition.recentRecoverInterval) {
          const startTime = new Date().getTime() - this.queryCondition.recentRecoverInterval * 3600000
          const formatStartTime = this.__formatTime(startTime)
          const recentRecoverIntervalFilter = [
            this.__newFilter('recoverTime', 'GE', formatStartTime, 'AND'),
            this.__newFilter('alarmStatus', 'EQ', 'RECOVER', 'AND'),
          ]
          // if(this.queryCondition.recentRecoverAlarmLevel && this.queryCondition.recentRecoverAlarmLevel.split(',').length > 0) {
          //   recentRecoverIntervalFilter.push(this.__newFilter('alarmLevel', 'IN', this.queryCondition.recentRecoverAlarmLevel.split(','), 'AND'))
          // }
          if(this.queryCondition.resourceId != null || this.queryCondition.resourceClass != null) {
            const resourceFilter = []
            if(this.queryCondition.resourceId != null) {
              resourceFilter.push(
                this.__newFilter('resourceId', 'IN', this.queryCondition.resourceId.split(',').map(ri => parseInt(ri)), 'OR')
              )
            }
            if(this.queryCondition.resourceClass != null) {
              const metaArr = []
              const metas = this.queryCondition.resourceClass.split(',')
              metas.forEach(meta => {
                this.addMeta(meta, metaArr)
              })
              resourceFilter.push(
                this.__newFilter('resourceClass', 'IN', metaArr, 'OR')
              )
            }
            const filters = { condition: "AND", filters: resourceFilter }
            recentRecoverIntervalFilter.push(filters)
          }
          if(this.queryCondition.alarmType != null) {
            recentRecoverIntervalFilter.push(this.__newFilter('alarmType', 'IN', this.queryCondition.alarmType.split(','), 'AND'))
          }
          if(this.queryCondition.excludeAlarmType != null) {
            recentRecoverIntervalFilter.push(this.__newFilter('alarmType', 'N_I', this.queryCondition.excludeAlarmType, 'AND'))
          }
          model.filters = this.__andFilters(recentRecoverIntervalFilter, model.filters, 'OR')
        }
      }
      const { treeData } = getTreeData(this.targetTypes, this.excludeAlarmType);
      this.treeData = treeData;
      this.initAlarmCount(model);
      if(!this.isExport) {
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
        alarmService.downloadAlarm(model)
      }
    },
    initAlarmCount(params) {
      return getTreeDataWithCount( this.targetTypes, this.excludeAlarmType, params ).then(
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
      this.config.alarmStatus = this.currTreeId < 0 ? null : this.currTreeId%2 === 1 ? 'ALARM' : 'RECOVER'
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
    handleTrapResourceClick(data) {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");

      formDataService.get(formName, data.row.resourceId).then(res => {
        const data = getObject(res.data);
        const ifHasResource = res.status == 200 && data.label;
        const ifResourceDeleted = res.status == 404 || !data.label;

        if (ifHasResource) {
          this.$toPage({name: 'resourceShow', params:{meta: data.row.resourceClass, template: 'resource', id: data.row.resourceId}});
        } else if (ifResourceDeleted) {
          this.$message.warning("该资源已删除");
        } else {
          this.$error("读取资源失败", res);
        }
      })
    },
    exportAlarm() {
      this.isExport = true
      this.$refs.table.reloadData()
    },
    initQueryCondition() {
      this.source = this.$route.query.source
      this.queryCondition = {}
      if(this.source == 'timeline') { // 如果是实时告警跳过来的，勾选了最近几小时没有勾选告警等级，则只过滤最近几小时
        if(this.$route.params.resourceId != null && this.$route.params.resourceId != -1) {
          const paramsResourceId = String(this.$route.params.resourceId)
          this.queryCondition.resourceId = paramsResourceId
        }
        if(this.$route.query.resourceClass != null && this.$route.query.resourceClass !== '') {
          this.queryCondition.resourceClass = this.$route.query.resourceClass
        }
        if(this.$route.query.alarmType != null && this.$route.query.alarmType !== '') {
          this.queryCondition.alarmType = this.$route.query.alarmType
          this.targetTypes = this.$route.query.alarmType.split(',');
        }
  
        if(this.$route.query.alarmLevel != null && this.$route.query.alarmLevel !== '') {
          this.queryCondition.alarmLevel = this.$route.query.alarmLevel
        }
  
        if(this.$route.query.recentRecoverInterval != null) {
          this.queryCondition.recentRecoverInterval = this.$route.query.recentRecoverInterval
          // if(this.$route.query.recentRecoverAlarmLevel != null && this.$route.query.recentRecoverAlarmLevel !== '') {
          //   this.queryCondition.recentRecoverAlarmLevel = this.$route.query.recentRecoverAlarmLevel
          // }
        }
      } else { // 不是从实时告警跳转过来的
        if(this.config.resourceId != null) {
          this.config.resourceId = this.$route.params.resourceId;
          this.queryCondition.resourceId = this.config.resourceId
        }
        if(this.$route.params.detectorId != null && this.$route.params.detectorId != -1) {
          this.config.detectorId = this.$route.params.detectorId;
          this.queryCondition.detectorId = this.$route.params.detectorId
        }
        if(this.$route.query.alarmType != null && this.$route.query.alarmType !== '') {
          this.config.alarmType = this.$route.query.alarmType;
          this.queryCondition.alarmType = this.$route.query.alarmType
        }
        if(this.$route.query.excludeAlarmType != null) {
          this.excludeAlarmType = this.$route.query.excludeAlarmType;
          this.queryCondition.excludeAlarmType = this.$route.query.excludeAlarmType
        }
        if (this.config.alarmType) {
          this.targetTypes = [this.config.alarmType];
        }
      }
    }
  },
};
