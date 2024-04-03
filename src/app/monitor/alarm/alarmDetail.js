import { mapActions } from 'vuex'
import metricsService from '@/api/monitor/metricsService.js';
import alarmService from '@/api/monitor/alarmService.js'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import RealTimeChart from "@/app/monitor/alarm/chart/realTimeChart.vue";
import HistoryChart from "@/app/monitor/alarm/chart/historyIndex.vue";
import StormAlarmPlay from "@/app/monitor/alarm/chart/stormAlarmPlay.vue";
import utils from '@/utils/utils.js'
import { getArray, isObject } from "@/utils/index.js";
import { flatTree } from "@/utils/tree";
import fileService from "@/api/file/fileService.js";
import moTemplateService from "@/api/monitor/moTemplateService.js";
import kbLabelService from "@/api/kb/kbSetting/kbLabel/kbLabelService";
import kbTypeService from '@/api/kb/kbSetting/kbType/kbTypeService';
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import snapShotTable from "@/app/monitor/alarm/snapShot/table.vue";
import snapShotForm from "@/app/monitor/alarm/snapShot/form.vue";

import Tinymce from "@/components/element-admin/Tinymce";
import { syslogLevel, syslogType } from '../moSetting/sampling/constant';

import conditionTableVue from "../moSetting/syslogSetting/conditionTable.vue";
import { debounce } from "lodash";
import AlarmLabel from '@/app/components/alarm/label';

export default {
  name: 'alarmDetail',
  components: {
    samplingSelect,
    resourcePicker,
    RealTimeChart,
    HistoryChart,
    conditionTableVue,
    Tinymce,
    StormAlarmPlay,
    AlarmLabel,
    snapShotTable,
    snapShotForm
  },
  data() {
    return {
      form: {
        alarmLabel: "",
        alarmLevel: null,
        alarmStatus: "",
        alarmTime: null,
        alarmType: "",
        alarmValue: "",
        confirmStatus: null,
        detectorExpression: {},
        detectorId: null,
        detectorLabel: "",
        id: null,
        indicatorName: "", //指标标识
        indicatorLabel: "", //指标名称
        recoverReason: "",
        recoverTime: null,
        resourceClass: "",
        resourceId: null,
        resourceName: "",
        updatedTime: null,
        createdTime: null,
        createdBy: "",
        updatedBy: "",
        syslogExpression: [],
      },
      newMetricsForm: {
        resourceClass: '',
        resourceId: null,
        indicatorId: null,
        itemName: '',
        alias: '',
        unit: '',
        keyValue: '',
      },
      columns: [],
      rules: {
      },
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: ""
      },
      // 新增知识 dialog -- start
      addKbData: {
        addkbFormVisible: false,
        addKbFormLoading: true,
        btnLoading: false,
        // tinymce加载标识
        tinymceLoading: true,
        addkbForm: {
          categoryId: null,
          label: "",
          flag: "1",
          tags: [],
          description: "",
          originalContent: "",
        },
        addkbFormRules: {
          label: [
            { required: true, message: '不能为空', trigger: 'blur' },
          ],
          categoryId: [
            { required: true, message: '不能为空', trigger: 'change' },
          ],
        },
        // 标签选项
        tagOptions: [],
        categoryOptions: [],
      },
      // 新增知识 dialog -- end
      showRecoverChartVisible: false,
      showAlarmChartVisible: false,
      confirmRules: {
        confirmInfo: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      isBeeper: false,
      indicatorItemTableConfig: {
        selectMode: false,
        columns: [
          { name: "indicatorLabel", label: "指标名称", width: 100 },
          // { name: "itemName", label: "指标项标识", width: 80 },
          { name: "itemLabel", label: "指标项名称", width: 100 },
          {
            name: "keyValue", label: "键值", width: 80, hidden: () => {
              return !this.isCollectionType
            }
          },
          { name: "value", label: "采集值", type: 'template', width: 100 }
        ],
        operation: {
          width: 80,
          actions: [
            {
              label: "历史数据", icon: "&#xe633;", act: this.showRecoverChart, hide: true, validate: (row, index) => {
                return row.dataType != 'string' && row.dataType != 'enum' && !row.isKey && row.dataType != 'timetick' && (row.indicatorName != 'host_info' || (row.indicatorName == 'host_info' && row.itemName != 'uptime')) && (row.indicatorName != 'system' || (row.indicatorName == 'system' && row.itemName != 'upTime'));
              }
            },
            {
              label: "实时数据", icon: "&#xe632;", act: this.showAlarmChart, hide: true, validate: (row, index) => {
                return row.dataType != 'string' && row.dataType != 'enum' && !row.isKey && row.dataType != 'timetick' && row.indicatorName != 'ip_status' && row.indicatorName != 'dev_status' && this.form.resourceClass != 'Link' && this.form.resourceClass != 'PhysicalLink' && (row.indicatorName != 'host_info' || (row.indicatorName == 'host_info' && row.itemName != 'uptime'))  && (row.indicatorName != 'system' || (row.indicatorName == 'system' && row.itemName != 'upTime'));
              }
            }
          ]
        },
        sort: { column: 'value', order: 'desc' },
        pageNum: 1,
        pageSize: 15,
      },
      indicatorItemPage: [],
      showfilterPanel: true,
      fileCategory: 'alarm',
      snmpOptions: [{
        label: 'V1',
        value: 'V1'
      }, {
        label: 'V2C/V3',
        value: 'V2C'
      }],
      trapTableConfig: {
        selectMode: false,
        columns: [
          { name: "key", label: "OID", width: 120, sortable: false },
          { name: "value", label: "当前值", width: 120, sortable: false },
          { name: "description", label: "描述", width: 180, sortable: false }
        ],
        sort: {},
      },
      ipTableConfig: {
        selectMode: false,
        columns: [
          { name: "ip", label: "IP地址", sortable: false },
          { name: "mac", label: "MAC地址", sortable: false },
          { name: "linkIp", label: "接入设备", sortable: false },
          { name: "linkPort", label: "接入端口", sortable: false }
        ],
        sort: {},
      },
      variableList: [],
      stormAlarmTableConfig: {
        selectMode: false,
        height: 330,
        columns: [
          { name: "resourceLabel", label: "资源名称", width: 120, sortable: false },
          { name: "ip", label: "管理IP", width: 120, sortable: false },
          { name: "portName", label: "端口名称", width: 120, sortable: false },
          { name: "indicator", label: "指标名称", width: 120, sortable: false },
          { name: "value", label: "监测值", type: "template", width: 180, sortable: false }
        ],
        sort: {},
      },
      ipAlarmValueList: [],
      ipAlarmRuleList: [],
      syslogLevel,
      syslogType,
      isCollectionType: false,
      fishboneData: [],
      showMore: false,
      showEllipsis: false,
      alarmRuleDetailVisible: false,
      delayOptions: [{ value: 0, label: "0次" }, { value: 1, label: "1次" }, { value: 2, label: "2次" }, { value: 3, label: "3次" }],
      templateOptions: [],
      showLeaveMessageTooltip: false,
      confirmRecoverDialogVisible: false,
      handleConfirmDialogCfmLoading: false,
      snapshotDataDialogVisible: false,
      snapshotData: null
    }
  },
  watch: {
    "form.alarmLabel": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  computed: {
    stormAlarmTable() {
      const result = [];
      this.form.alarmValue.map(item => {

        if (item.resourceId) {
          // console.log("🚀 ~ stormAlarmTable ~ Object.keys(item):", Object.keys(item), item.ip)
          for (let key of Object.keys(item)) {
            if (key === 'connector') {
              const originData = {
                resourceLabel: item.resourceLabel,
                ip: item.ip,
                portName: item.portName,
              }
              if (item[key]) {
                //connector: true
                if (item.cpu && item.cpuException) {
                  if (!result.map(item => item.ip).includes(item.ip)) {
                    result.push({
                      ...originData,
                      indicator: "CPU平均使用率",
                      portName: "--",
                      value: `${item.cpu ? item.cpu + '%' : ''}`
                    })
                  }
                }
                if (item.inPkt && item.inPktException) {
                  result.push({
                    ...originData,
                    indicator: "最大进广播包",
                    value: `${item.inPkt ? item.inPkt : ''}pps`
                  })
                }
                if (item.outPkt && item.outPktException) {
                  result.push({
                    ...originData,
                    indicator: "最大出广播包",
                    value: `${item.outPkt ? item.outPkt + 'pps' : ''}`
                  })
                }
                if (item.outDiscard && item.outDiscardException) {
                  result.push({
                    ...originData,
                    indicator: "端口发送丢包数",
                    value: `${item.inDiscard ? item.inDiscard + 'pps' : ''}`
                  })
                }
                if (item.inDiscard && item.inDiscardException) {
                  result.push({
                    ...originData,
                    indicator: "端口接受丢包数",
                    value: `${item.inDiscard ? item.inDiscard + 'pps' : ''}`
                  })
                }
              } else {
                //connector: false
                if (!result.map(item => item.ip).includes(item.ip)) {
                  result.push({
                    ...originData,
                    portName: "--",
                    indicator: "通断状态",
                    value: "断开"
                  })
                }
              }
            }
          }
        }
      });

      return result;
    },
  },
  created() {
    this.form.id = this.$route.params.id
    this.getAlarm()
  },
  deactivated() {
    // 页面失活，隐藏message弹窗
    this.closeLeaveMessageTooltip();
  },
  methods: {
    ...mapActions({
      openHelpCenterDialog: 'app/openHelpCenterDialog',
      setKeywordInUserbar: 'app/setKeywordInUserbar',
    }),
    getAlarm() {
      this.showfilterPanel = false
      alarmService.getAlarm(this.form.id).then(res => {
        if (res.status == 200) {
          this.form = res.data ? res.data : {}
          if (!this.form.detectorExpression) {
            this.form.detectorExpression = {};
          }
          if (this.form.alarmType == 'perf' && this.form.snapshotIndicatorValue) {
            this.snapshotData = JSON.parse(this.form.snapshotIndicatorValue)
          } else {
            this.snapshotData = null
          }
          this.getNodeTemplateList()
          this.fishboneData = []
          if (this.form.historyAlarmList && this.form.historyAlarmList.length > 0) {
            //如果查询到的历史告警条数超过8条，显示更多按钮(无论当前告警在不在里面，因为如果不在则说明实际历史告警条数比查询到的更多)
            if (this.form.historyAlarmList.length > 8) {
              this.showMore = true;
            }
            const index = this.form.historyAlarmList.findIndex(h => h.id == this.form.id)
            if (index < 0 || index > 7) { // 当前告警不在最新8条告警中时，需要显示为：当前告警(鱼尾) ... 最新7条告警(鱼头)
              this.showEllipsis = true
              for (let i = 0; i < 7; i++) {
                const item = this.form.historyAlarmList[i]
                this.fishboneData.push({
                  id: item.id,
                  isCurrent: false,
                  alarmTime: item.alarmTime,
                  alarmStatus: item.alarmStatus,
                  left: 0
                })
              }
              this.fishboneData.push({
                id: this.form.id,
                isCurrent: true,
                alarmTime: this.form.alarmTime,
                alarmStatus: this.form.alarmStatus,
                left: 0
              })
            } else { // 当前告警在最新8条告警中时，仅需要显示最新8条告警
              this.showEllipsis = false
              let len = Math.min(this.form.historyAlarmList.length, 8)
              for (let i = 0; i < len; i++) {
                const item = this.form.historyAlarmList[i]
                this.fishboneData.push({
                  id: item.id,
                  isCurrent: i === index,
                  alarmTime: item.alarmTime,
                  alarmStatus: item.alarmStatus,
                  left: 0
                })
              }
            }
          } else {
            this.showMore = false
            this.showEllipsis = false
            this.fishboneData.push({
              id: this.form.id,
              isCurrent: true,
              alarmTime: this.form.alarmTime,
              alarmStatus: this.form.alarmStatus,
              left: 0
            })
          }
          try {
            this.form.alarmValue = res.data.alarmValue != null && res.data.alarmValue != '' ? JSON.parse(res.data.alarmValue) : {}
            this.form.alarmValue.variable = this.form.alarmValue.variable != null && this.form.alarmValue.variable != '' ? JSON.parse(this.form.alarmValue.variable) : {}
          } catch (error) {
            console.log(error);
          }
          if (res.data) {
            this.$set(this.form, 'duration', this.__formatDuration(this.form.alarmTime, this.form.recoverTime))
            if (this.form.alarmType == 'perf') {
              if (this.form.detectorExpression?.isOffAlarm) {
                this.showfilterPanel = true;
                this.getMetricsIfOffline();
              } else {
                if (this.form.indicatorId != null && this.form.indicatorId != '') {
                  this.getMetrics();
                }
              }
            }
          }
          if (this.form.alarmStatus == 'ALARM') {
            this.isBeeper = true
          } else {
            this.isBeeper = false
          }
          if (this.form.alarmType == 'trap') {
            this.variableList = []
            if (this.form.alarmValue && this.form.alarmValue.variable != null) {
              for (let [k, v] of Object.entries(this.form.alarmValue.variable)) {
                this.variableList.push({
                  key: k,
                  value: v,
                  description: ''
                })
              }
            }
            this.showfilterPanel = true
          }

          if (this.form.alarmType === 'syslog') {
            this.form.syslogExpression = JSON.parse(res.data.syslogExpression);
          }

          if (this.form.alarmType === "ip") {
            if (isObject(this.form.alarmValue) && Object.keys(this.form.alarmValue).length > 0) {
              this.ipAlarmValueList = [this.form.alarmValue];
            }

            if (res.data.detectorExpression) {
              this.ipAlarmRuleList = [res.data.detectorExpression]
            }
          }

          this.ensureLineLeftPosition()
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getMetrics() {
      metricsService.getMetrics(this.form.indicatorId).then(res => {
        if (res.status == 200) {
          const metricsItems = res.data.items
          this.isCollectionType = res.data.type == 'collection'
          this.columns = res.data.items.map(item => ({
            ...item,
            name: item.name,
            label: item.label + (item.unit != null && item.unit != '' ? '(' + item.unit + ')' : ''),
          }))
          this.showfilterPanel = true
          this.indicatorItemPage = []
          if (this.form.alarmValue) {
            // const alarmValue = JSON.parse(this.form.alarmValue)
            this.form.alarmValue.forEach(item => {
              const entry = Object.entries(item)[0]
              const indicatorItemName = entry[0]
              const indicatorItemValue = entry[1]
              const indicatorItem = metricsItems.find(c => c.name === indicatorItemName)
              this.indicatorItemPage.push({
                resourceClass: this.form.resourceClass,
                resourceId: this.form.resourceId,
                indicatorId: res.data.id,
                indicatorName: res.data.name,
                indicatorLabel: res.data.label,
                itemName: indicatorItemName,
                itemLabel: indicatorItem.label,
                dataType: indicatorItem.dataType,
                value: indicatorItemValue,
                unit: indicatorItem.unit,
                keyValue: this.form.indicatorKey,
                dict: indicatorItem.dict
              })
            })
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getMetricsIfOffline() {
      const config = { filters: [], pageNum: 1, pageSize: 10000, sort: { column: "updatedTime", order: "desc" }, selectClass: this.form.resourceClass };

      return metricsService.queryMetricsList(config, true).then(res => {
        if (res.status == 200) {
          const rows = res.data.rows;

          this.indicatorItemPage = []

          if (this.form.alarmValue) {
            this.form.alarmValue.forEach(alarmValueItem => {
              let indicator = null;
              let indicatorItem = null;

              indicator = rows.find((row) => row.name === alarmValueItem.indicator);

              if (indicator) {
                indicatorItem = indicator.items.find((item) => item.name === alarmValueItem.indicatorItem);
              }

              this.indicatorItemPage.push({
                indicatorLabel: indicator?.label,
                itemName: indicatorItem?.name,
                keyValue: this.form.indicatorKey,
                value: alarmValueItem?.value,
                unit: indicatorItem?.unit || "",
                resourceClass: this.form.resourceClass,
                resourceId: this.form.resourceId,
                indicatorId: indicator?.id,
                indicatorName: indicator?.name,
                itemLabel: indicatorItem?.label,
                dataType: indicatorItem?.dataType,
                dict: indicatorItem.dict
              })
            })
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$toPage({
        name: 'alarm'
      }, true)
    },
    alarmClick(item) {
      if (item.id === this.form.id) { // 该条历史数据就是本详情页的数据，就不用跳转了
        return
      }
      this.$toPage({ name: 'alarmDetail', params: { id: item.id } })
    },
    //参数是告警时间，返回的是告警时长
    alarmDuration(time1, time2) {
      let now = Math.floor((time1 - time2) / 1000);
      let h = 0;
      let m = 0;
      let s = 0;
      let d = 0;
      if (now < 60) {
        s = now
        return (s + "秒")
      } else if (now >= 60 && now < 3600) {
        m = Math.floor(now / 60)
        s = now % 60
        return (m + "分" + s + "秒")
      } else if (now >= 3600 && now < 86400) {
        h = Math.floor(now / 3600)
        m = Math.floor((now % 3600) / 60)
        s = now % 60
        return (h + "时" + m + "分" + s + "秒")
      } else {
        d = Math.floor(now / 86400)
        h = Math.floor((now % 86400) / 3600)
        m = Math.floor((now % 3600) / 60)
        s = now % 60
        return (d + "天" + h + "时" + m + "分" + s + "秒")
      }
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
                message: '确认成功',
                type: 'success',
              });
              this.getAlarm()
              this.closeLeaveMessageTooltip();
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        } else {
          return false
        }
      })
    },
    openConfirmRecoverDialog() {
      this.confirmRecoverDialogVisible = true;
    },
    closeConfirmRecoverDialog() {
      this.confirmRecoverDialogVisible = false;
    },
    handleConfirmDialogCfm() {
      this.handleConfirmDialogCfmLoading = true;

      alarmService.recoverAlarm(this.form.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '恢复成功',
            type: 'success',
          });
          this.closeConfirmRecoverDialog();
          this.getAlarm()
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      }).finally(() => {
        this.handleConfirmDialogCfmLoading = false;
      })
    },
    refreshDuration() {
      if (this.form) {
        this.form.duration = this.__formatDuration(this.form.alarmTime, this.form.recoverTime)
        if (this.form.alarmStatus == 'ALARM') {
          this.isBeeper = true
        } else {
          this.isBeeper = false
        }
      }
    },
    showRecoverChart(row) {
      this.newMetricsForm.resourceClass = row.resourceClass
      this.newMetricsForm.resourceId = row.resourceId
      this.newMetricsForm.indicatorName = row.indicatorName
      this.newMetricsForm.itemName = row.itemName
      this.newMetricsForm.alias = row.keyValue != null && row.keyValue != '' ? row.indicatorLabel + '-' + row.itemLabel + '-' + row.keyValue : row.indicatorLabel + '-' + row.itemLabel
      this.newMetricsForm.unit = row.unit
      this.newMetricsForm.keyValue = row.keyValue
      this.showRecoverChartVisible = true
    },
    showAlarmChart(row) {
      this.newMetricsForm.resourceClass = row.resourceClass
      this.newMetricsForm.resourceId = row.resourceId
      this.newMetricsForm.indicatorId = row.indicatorId
      this.newMetricsForm.indicatorName = row.indicatorName
      this.newMetricsForm.itemName = row.itemName
      this.newMetricsForm.alias = row.keyValue != null && row.keyValue != '' ? row.indicatorLabel + '-' + row.itemLabel + '-' + row.keyValue : row.indicatorLabel + '-' + row.itemLabel
      this.newMetricsForm.unit = row.unit
      this.newMetricsForm.keyValue = row.keyValue
      this.newMetricsForm.lastValue = row.value
      this.newMetricsForm.lastTime = this.form.alarmTime
      this.showAlarmChartVisible = true
    },
    formatterTime(time) {
      if (!time) {
        return ''
      }
      return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
    },
    downFile(fileCode) {
      fileService.download(fileCode)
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
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      }
    },
    removeFile() {
      this.confirmForm.fileCode = ""
      this.confirmForm.fileName = ""
      this.$refs.fileInput.value = null;
    },
    toAlarmRuleDetail() {
      this.$toPage({
        name: 'alarmRuleDetail',
        query: {
          resourceClass: this.form.resourceClass
        },
        params: {
          id: this.form.detectorId
        }
      })
    },
    toMetricsDetail() {
      this.$toPage({
        name: 'metricsDetail',
        params: {
          selectClass: this.form.resourceClass,
          id: this.form.indicatorId
        }
      })
    },
    goDetail(item) {
      if (item.isCurrent) {
        return
      }
      this.$toPage({
        name: 'alarmDetail',
        params: {
          id: item.id
        }
      })
    },
    ensureLineLeftPosition() {
      const fishboneLen = this.fishboneData.length
      for (let i = 0; i < fishboneLen; i++) {
        const item = this.fishboneData[i]
        if (fishboneLen == 1) {
          item.left = 542 - 60
        } else if (fishboneLen == 2) {
          if (i == 0) {
            item.left = 640 - 60
          } else if (i == 1) {
            item.left = 444 - 60
          }
        } else if (fishboneLen == 3) {
          if (i == 0) {
            item.left = 798 - 60
          } else if (i == 1) {
            item.left = 602 - 60
          } else if (i == 2) {
            item.left = 406 - 60
          }
        } else if (fishboneLen == 4) {
          if (i == 0) {
            item.left = 836 - 60
          } else if (i == 1) {
            item.left = 640 - 60
          } else if (i == 2) {
            item.left = 444 - 60
          } else if (i == 3) {
            item.left = 248 - 60
          }
        } else if (fishboneLen == 5) {
          if (i == 0) {
            item.left = 1029 - 60
          } else if (i == 1) {
            item.left = 820 - 60
          } else if (i == 2) {
            item.left = 612 - 60
          } else if (i == 3) {
            item.left = 405 - 60
          } else if (i == 4) {
            item.left = 197 - 60
          }
        } else if (fishboneLen == 6) {
          if (i == 0) {
            item.left = 1028 - 60
          } else if (i == 1) {
            item.left = 857 - 60
          } else if (i == 2) {
            item.left = 685 - 60
          } else if (i == 3) {
            item.left = 515 - 60
          } else if (i == 4) {
            item.left = 343 - 60
          } else if (i == 5) {
            item.left = 172 - 60
          }
        } else if (fishboneLen == 7) {
          if (i == 0) {
            item.left = 1031 - 60
          } else if (i == 1) {
            item.left = 887 - 60
          } else if (i == 2) {
            item.left = 745 - 60
          } else if (i == 3) {
            item.left = 601 - 60
          } else if (i == 4) {
            item.left = 459 - 60
          } else if (i == 5) {
            item.left = 316 - 60
          } else if (i == 6) {
            item.left = 172 - 60
          }
        } else if (fishboneLen == 8) {
          if (i == 0) {
            item.left = 1032 - 60
          } else if (i == 1) {
            item.left = 908 - 60
          } else if (i == 2) {
            item.left = 792 - 60
          } else if (i == 3) {
            item.left = 664 - 60
          } else if (i == 4) {
            item.left = 541 - 60
          } else if (i == 5) {
            item.left = 416 - 60
          } else if (i == 6) {
            item.left = 296 - 60
          } else if (i == 7) {
            item.left = 170 - 60
          }
        }
      }
    },
    // 查询标签选项
    queryTags() {
      return kbLabelService.getTree()
        .then((res) => {
          if (res.status === 200) {
            this.addKbData.tagOptions = res.data.map((tag) => {
              return {
                ...tag,
                value: tag.label
              }
            });
          } else {
            this.$errorTip(res.message)
          }
        })
    },
    // 查询知识分类
    queryCategories() {
      return kbTypeService.getTree().then(res => {
        if (res.status === 200) {
          const data = getArray(res.data);
          const categoryOptions = [];

          flatTree({ tree: data })
            .map((node) => {
              const { label, id: value } = node;
              const option = {
                label,
                value,
              };
              categoryOptions.push(option);
            });

          this.addKbData.categoryOptions = categoryOptions;
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    async openAddKbDialog() {
      this.addKbData.addkbFormVisible = true;
      this.addKbData.addKbFormLoading = true;

      const queryTagProm = this.queryTags();
      const queryCategoryProm = this.queryCategories();
      const PromiseList = [queryTagProm, queryCategoryProm];

      await Promise.allSettled(PromiseList);

      this.addKbData.addKbFormLoading = false;
    },
    confirmAddKbDialog() {
      this.$refs.addkbForm.validate((valid, params) => {
        if (valid) {
          const data = { ...this.addKbData.addkbForm };
          data.tags = data.tags.join(",");

          this.addKbData.btnLoading = true;

          kbKnowledgeService.add(data).then(res => {
            if (res.status == 200) {
              this.$success("保存成功");
              this.closeAddKbDialog();
            } else {
              this.$errorTip(res.message);
            }
          }).catch(err => {
            this.$errorTip("保存失败", err);
          })
            .finally(() => {
              this.addKbData.btnLoading = false;
            })
        }
      });
    },
    closeAddKbDialog() {
      this.addKbData.addkbFormVisible = false;
      this.addKbData.addKbFormLoading = false;
      this.addKbData.tinymceLoading = true;
      this.addKbData.btnLoading = false;
      this.$refs.addkbForm.resetFields();
    },
    openSearchKbDialog() {
      // this.setKeywordInUserbar();
      this.openHelpCenterDialog();
    },
    tinymceLoadFinish() {
      this.addKbData.tinymceLoading = false;
    },
    popAlarmRuleDetail() {
      this.alarmRuleDetailVisible = true
    },
    getNodeTemplateList() {
      if (!this.form.detectorExpression.resourceClass) {
        this.templateOptions = []
        return
      }
      return moTemplateService.queryTemplateList({
        filters: [],
        pageNum: 1,
        pageSize: 100,
        resourceClass: this.form.detectorExpression.resourceClass
      }).then(res => {
        if (res.status == 200) {
          const templateList = res.data.rows
          this.templateOptions = []
          templateList && templateList.length > 0 && templateList.forEach(item => {
            this.templateOptions.push({
              label: item.label,
              value: item.id,
              isDefault: item.isDefault,
            })
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    showStormAlarmPlay() {
      this.$refs.stormAlarmPlay.showDialog();
    },
    openLeaveMessageTooltip() {
      if (this.showLeaveMessageTooltip) {
        this.closeLeaveMessageTooltip();
      } else {
        this.confirmForm.alarmId = this.form.id
        this.confirmForm.confirmInfo = ""
        this.confirmForm.fileCode = ""
        this.confirmForm.fileName = ""
        this.showLeaveMessageTooltip = true;
        this.$refs.confirmForm.resetFields();
      }
    },
    closeLeaveMessageTooltip() {
      this.showLeaveMessageTooltip = false;
    },
    closeSnapshotDataDialog() {
      this.snapshotDataDialogVisible = false
    },
    showSnapshotData() {
      this.snapshotDataDialogVisible = true
    }
  },
};
