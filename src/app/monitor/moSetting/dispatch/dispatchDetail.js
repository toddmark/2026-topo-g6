import programService from "@/api/monitor/moSetting/program/programService";
import dispatchService from '@/api/monitor/moSetting/dispatch/dispatchService.js';
import LeftRightTemplate from '@/components/template/left-right-template';
import ResourceTree from '@/app/components/resourceTree'
import metricsService from '@/api/monitor/moSetting/metrics/metricsService.js';

export default {
  name: 'dispatchDetail',
  components: {
    LeftRightTemplate,
    ResourceTree
  },
  data() {
    return {
      form: {
        id: '',
        name: '',
        ruleId: '',
        ruleName: '',
        progress: null,
        status: '',
        startTime: null,
        endTime: null,
        totalTime: null,
        updatedBy: null,
        updatedTime: null,
      },
      activeNames: ['1', '2'],
      config: {
        selectClass: null,
      },
      resourceList: null,
      tag: 'result',
      tableConfig: {
        selectMode: false,
        columns:[
          { name: "name", label: "指标标识", width:100},
          { name: "label", label: "指标名称", width:120, type:"template" }, 
          { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", width:80}, 
          { name: "resourceClass", label: "来源", type: 'template', width:80}, 
          { name: "description", label: "描述", width:150, sortable:false }, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100}
        ],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
    }
  },
  created() {
    this.resourceList = this.$store.getters.resourceInfo
    this.form.id = this.$route.params.id
    this.getById()
  },

  methods: {
    getFirstLeaf(data) {
      this.config.selectClass = data.name
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(data.id)
      })
    },
    getResourceMetrics(data) {
      this.config.selectClass = data.name
      this.$refs.table.reloadData();
    },
    getMetricsList(config) {
      if(!config) {
        config = {filters: []}
      }
      config = {...this.config, ...config}
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getExecStatusColor(status) {
      if (status == "0") {
        return "blue-column"
      } else if (status == "1") {
        return "yellow-column"
      } else if (status == "2") {
        return "green-column"
      } else if (status == "3") {
        return "red-column"
      }
    },
    getById() {
      dispatchService.getDispatch(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
  },
};