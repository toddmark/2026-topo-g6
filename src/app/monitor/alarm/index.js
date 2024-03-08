import alarmService from '@/api/monitor/alarmService.js'
import fileService from "@/api/file/fileService.js";
import formDataService from "@/api/form/formDataService.js";
import { getString, tryParse } from "@/utils/index";
import { getTreeDataWithCount, getTreeData } from "./utils/tree";
import AlarmLabel from '@/app/components/alarm/label';

export default {
  name: 'alarm',
  components: {
    AlarmLabel
  },
  data() {
    const { treeData } = getTreeData();
    return {
      treeData,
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
        operation: {
          width: 70,
          actions: [
            {
              label: "人工恢复", icon: "&#xe630;", act: this.recoverAlarm, permission: "monitor:alarm:recover", validate: (row, index) => {
                return row.alarmStatus == 'ALARM';
              }
            },
            { label: "留言", icon: "&#xe6a4;", act: this.popConfirmAlarm },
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
        operation: {
          width: 70,
          actions: [
            {
              label: "人工恢复", icon: "&#xe630;", act: this.recoverAlarm, permission: "monitor:alarm:recover", validate: (row, index) => {
                return row.alarmStatus == 'ALARM';
              }
            },
            { label: "留言", icon: "&#xe6a4;", act: this.popConfirmAlarm },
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
        operation: {
          width: 70,
          actions: [
            {
              label: "人工恢复", icon: "&#xe630;", act: this.recoverAlarm, permission: "monitor:alarm:recover", validate: (row, index) => {
                return row.alarmStatus == 'ALARM';
              }
            },
            { label: "留言", icon: "&#xe6a4;", act: this.popConfirmAlarm },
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
        operation:{
          width: 70,
          actions: [
            {label: "人工恢复", icon: "&#xe630;", act: this.recoverAlarm, permission: "monitor:alarm:recover", validate:(row, index)=>{
              return row.alarmStatus == 'ALARM';
            }},
            {label: "留言", icon: "&#xe6a4;", act: this.popConfirmAlarm},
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
      isExport: false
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
  },
  created() {
    this.config.alarmStatus = null
    this.initAlarmCount();
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.tree.setCurrentKey(this.currTreeId);
    })
  },
  methods: {
    loadPage(config) {
      config.filters = [...config.filters, ...this.config.filters]
      config = { ...this.config, ...config }
      if(!this.isExport) {
        alarmService.queryAlarmList(config).then(res => {
          res = {"data":{"rows":[{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709860683000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709860682668,\"trapId\":\"fc5ebb4757824c8a94c637fec16b4ee7\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 22:54:34.05\\\"}\",\"version\":\"V2C\"}","code":"1955837153074c668f93385ebda65571","confirmStatus":"2","createdBy":"","createdTime":1709860684000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":160510,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709860684000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709815835000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709815835057,\"trapId\":\"95e278f7fe4244f5af5bed0a89073972\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 10:27:05.94\\\"}\",\"version\":\"V2C\"}","code":"224e4cb0a92e499f8f6b55690ce96ae9","confirmStatus":"2","createdBy":"","createdTime":1709815843000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":158621,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709815843000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709815830000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709815830056,\"trapId\":\"7a12ff4937f74c5599e5deccb423d87b\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 10:27:00.94\\\"}\",\"version\":\"V2C\"}","code":"e98c7f3661df4838b59cbc76891d4867","confirmStatus":"2","createdBy":"","createdTime":1709815832000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":158620,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709815832000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709815825000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709815825056,\"trapId\":\"ce06b08e2ca5448a83f2ae5521657c5d\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 10:26:55.94\\\"}\",\"version\":\"V2C\"}","code":"190ebc50551e4ac399c201721a06b6e7","confirmStatus":"2","createdBy":"","createdTime":1709815832000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":158619,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709815832000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709815820000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709815820056,\"trapId\":\"92c74c3719ef485382c942ca2c8f72f7\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 10:26:50.94\\\"}\",\"version\":\"V2C\"}","code":"13ca1623f3d642d3bc6c13984d3d58af","confirmStatus":"2","createdBy":"","createdTime":1709815823000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":158610,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709815823000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709815815000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709815815056,\"trapId\":\"75c7e4b17c2a422ebe824c7fae8bbce5\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 10:26:45.94\\\"}\",\"version\":\"V2C\"}","code":"b04331d999404e9495d8351e848516d4","confirmStatus":"2","createdBy":"","createdTime":1709815823000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":158609,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709815823000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709815810000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709815810055,\"trapId\":\"d7ebb591b1a147f7ad73969c23bd91af\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 10:26:40.94\\\"}\",\"version\":\"V2C\"}","code":"f9b658a244bc4bc5920f105b3177fe83","confirmStatus":"2","createdBy":"","createdTime":1709815811000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":158577,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709815811000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709815606000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709815606217,\"trapId\":\"a8c61fbbd89b4f6faa001a3ba07dc82c\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 10:23:17.10\\\"}\",\"version\":\"V2C\"}","code":"eedc7a80560c46189b7f2097a67570b7","confirmStatus":"2","createdBy":"","createdTime":1709815611000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":158342,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709815611000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709812871000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709812870968,\"trapId\":\"c571f49d577444a5a43502c7de205217\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 9:37:41.82\\\"}\",\"version\":\"V2C\"}","code":"61d7e665dbed49efa6c5a7aabf79c7dd","confirmStatus":"2","createdBy":"","createdTime":1709812879000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":154171,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709812879000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709812869000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709812869067,\"trapId\":\"8fce2854beb740a3a6246d6aea150bc1\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 9:37:39.92\\\"}\",\"version\":\"V2C\"}","code":"d15adf39338f49b382a19c5a3471391a","confirmStatus":"2","createdBy":"","createdTime":1709812869000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":154152,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709812869000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709812867000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709812867167,\"trapId\":\"3a0a1334b4364fadbf8c7219aed6b6ef\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 9:37:38.02\\\"}\",\"version\":\"V2C\"}","code":"d0d93848614f4cf398dfddd0b4e58fab","confirmStatus":"2","createdBy":"","createdTime":1709812869000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":154151,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709812869000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709812644000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709812644436,\"trapId\":\"476ae77e201b43a681006c67b32256c1\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 9:33:55.29\\\"}\",\"version\":\"V2C\"}","code":"195055c47a3545588261fe1796b1309f","confirmStatus":"2","createdBy":"","createdTime":1709812769000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":154030,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709812769000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709812643000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709812642536,\"trapId\":\"df54cd398c99489bb4b0aa7a57b0bf30\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 9:33:53.39\\\"}\",\"version\":\"V2C\"}","code":"d32aec098f3544e19992619c7e305e5a","confirmStatus":"2","createdBy":"","createdTime":1709812769000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":154029,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709812769000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709812641000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709812640635,\"trapId\":\"c8b8196725cb414c9ce7a220761cfa6d\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 9:33:51.48\\\"}\",\"version\":\"V2C\"}","code":"46168c89aace46c493f83f6cd77cea64","confirmStatus":"2","createdBy":"","createdTime":1709812769000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":154028,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709812769000,"version":1},{"alarmLabel":"192.168.200.2波音","alarmLevel":1,"alarmStatus":"ALARM","alarmTime":1709812398000,"alarmType":"trap","alarmValue":"{\"community\":\"public\",\"ip\":\"192.168.200.2\",\"label\":\"192.168.200.2\",\"time\":1709812397510,\"trapId\":\"e6e1684d9a0548268d8973b871609829\",\"type\":4,\"variable\":\"{\\\"1.3.6.1.6.3.1.1.4.1.0\\\":\\\"1.3.6.1.6.3.1.1.5.5\\\",\\\"1.3.6.1.6.3.1.1.4.3.0\\\":\\\"1.3.6.1.4.1.8072.3.2.10\\\",\\\"1.3.6.1.2.1.1.3.0\\\":\\\"9 days, 9:29:48.36\\\"}\",\"version\":\"V2C\"}","code":"0f60687c995c4009914cc4a1aef2d8a3","confirmStatus":"2","createdBy":"","createdTime":1709812398000,"detectorExpression":null,"detectorId":1,"detectorLabel":"波音","id":154022,"indicatorId":null,"indicatorKey":"","indicatorLabel":"","indicatorName":"","ipAlarmStrategy":"","recoverReason":"","recoverTime":null,"resourceClass":"3onedata","resourceId":343,"resourceIp":"192.168.200.2","resourceLabel":"三旺交换机[192.168.200.2]","resourceMac":"","resourceName":"3onedata_192.168.200.2","syslogExpression":"","templateId":null,"templateLabel":"","updatedBy":"","updatedTime":1709812398000,"version":1}],"total":120},"message":"操作成功.","status":200}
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
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      } else {
        this.isExport = false
        alarmService.downloadAlarm(config)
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
      this.config.alarmType = this.currTreeType
      this.config.alarmStatus = this.currTreeId < 0 ? null : this.currTreeId%2 === 1 ? 'ALARM' : 'RECOVER'
      this.isBeeper = false
      this.showTable = false
      this.$nextTick(() => {
        this.showTable = true
      })
    },
    refreshDuration() {
      if (this.page && this.page.length > 0) {
        this.page.forEach(item => {
          item.duration = this.__formatDuration(item.alarmTime, item.recoverTime)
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
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        } else {
          return false
        }
      })
    },
    batchRecoverAlarm() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量恢复',
          type: 'warning'
        });
        return
      }
      this.doRecoverAlarm(selection.map(item => item.id).join(','))
    },
    recoverAlarm({ id }) {
      this.doRecoverAlarm(id)
    },
    doRecoverAlarm(ids) {
      this.$confirm('确认恢复吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        alarmService.recoverAlarm(ids).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '恢复成功',
              type: 'success',
            });
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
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
    },
    clickTip(msg) {
      this.$message({
        message: msg,
        type: 'warning'
      });
      return
    },
    handleTrapResourceClick(data) {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");

      formDataService.get(formName, data.row.resourceId).then(res => {
        if (res.status == 200) {
          this.$toPage({name: 'resourceShow', params:{meta: data.row.resourceClass, template: 'resource', id: data.row.resourceId}});
        } else if (res.status == 404) {
          this.$message.warning("该资源已删除");
        } else {
          this.$error("读取资源失败", res);
        }
      })
    },
    exportAlarm() {
      this.isExport = true
      this.$refs.table.reloadData()
    }
  },
};
