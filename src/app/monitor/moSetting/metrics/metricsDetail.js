import programService from "@/api/monitor/programService";
import metricsService from '@/api/monitor/metricsService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import enumSelect from '@/app/components/enum/select';
import { debounce } from "lodash";

export default {
  name: 'metricsDetail',
  components: {
    resourceMeta,
    enumSelect
  },
  data() {
    return {
      root: "",
      form: {
        id: '',
        name: '',
        label: '',
        flag: '1',
        resourceClass: '',
        type: '',
        description: '',
        items: [],
      },
      programData: null,
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        items: [
          { required: true, message: '不能为空', trigger: 'blur'  }
        ]
      },
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "指标项标识", width: 100, type: 'input', isRequired: true, sortable: false },
          { name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false },
          { name: "dataType", label: "数据类型", width: 110, widthFixed:true, type: 'template', isRequired: true, sortable: false },
          { name: "dict", label: "枚举", width: 180, widthFixed:true, type: 'template', sortable: false },
          // { name: "isCounter", label: "计算类型", width: 100, type: 'template', isRequired: true, sortable: false },
          { name: "unit", label: "单位", width: 120, widthFixed:true, type: 'template', sortable: false },
          { name: "isConfig", label: "配置项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "isPerformance", label: "性能项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        ],
        sort: {},
      },
      tableConfigCollection: {
        selectMode: false,
        columns: [
          { name: "name", label: "指标项标识", width: 100, type: 'input', isRequired: true, sortable: false },
          { name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false },
          { name: "isKey", label: "唯一", width: 60, widthFixed:true, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 110, widthFixed:true, type: 'template', isRequired: true, sortable: false },
          { name: "dict", label: "枚举", width: 180, widthFixed:true, type: 'template', sortable: false },
          // { name: "isCounter", label: "计算类型", width: 100, type: 'template', isRequired: true, sortable: false },
          { name: "unit", label: "单位", width: 120, widthFixed:true, type: 'input', sortable: false },
          { name: "isConfig", label: "配置项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "isPerformance", label: "性能项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        ],
        sort: {},
      },
      is_counter_options: [{
        label: '直接获取',
        value: false
      }, {
        label: '运算',
        value: true
      }],
      dialogProgramVisible: false,
      programTableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "程序标识", width: 100 },
          { name: "label", label: "程序名称", width: 120, type: "router", router: { name: "programDetail", params: "id" } },
          { name: "type", label: "语言", type: "enum", enum: "monitor_program_type", width: 100 },
          { name: "description", label: "描述", width: 150, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },
        ],
        operation: {
          width: 60,
          actions: [{ name: "eye-open", label: "查看", icon: "eye-open", act: this.showFilterExpressDialog }]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      filterExpressVisible: false,
      filterConditions: null,
      queryResourceClass: '',
      columnOptions: []
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        const metaLabel = this.__getMetaLabel(this.$route.params.selectClass)
        this.$updateVisitedView({
          path,
          subTitle: metaLabel + val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.queryResourceClass = this.$route.params.selectClass
    this.form.id = this.$route.params.id
    this.getById()
  },
  methods: {
    getById() {
      metricsService.getMetrics(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          if(this.form.resourceClass != this.queryResourceClass) {
            this.form.flag = '1'
            if(this.form.items && this.form.items.length > 0) {
              this.form.items.forEach(item => {
                item.flag = '1'
              })
            }
          }
          programService.getProgramByResourceClassAndName(this.queryResourceClass, this.form.name).then(res => {
            this.programData = res.data
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "metrics",
        },
        close: true,
      });
    },
    goEdit() {
      this.$toPage({
        name: 'metricsEdit',
        params: {
          selectClass: this.queryResourceClass,
          id: this.form.id
        }
      }, true)
    },
    metricsAdd() {
      this.$toPage({
        name: 'metricsAdd',
        query: {
          selectClass: this.queryResourceClass
        }
      });
    },
    showFilterExpressDialog(row, index) {
      if(row.condition) {
        this.filterConditions = JSON.parse(row.condition)
        this.columnOptions = []
        let res = this.__getMetaClass(row.resourceClass)
        if (JSON.stringify(res.properties) == "{}") {
          this.$message.error(this.newMetricsForm.resourceClass + "里没有field值")
        } else {
          for (var key in res.properties) {
            this.columnOptions.push({ label: res.properties[key].label, value: res.properties[key].name })
          }
        }
      } else {
        this.filterConditions = null
        this.columnOptions = []
      }
      this.filterExpressVisible = true
    }
  },
};
