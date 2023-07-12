import programService from '@/api/monitor/moSetting/program/programService'
import metricsService from '@/api/monitor/moSetting/metrics/metricsService'
import Shell from './programItems/shell.vue'
import Snmp from './programItems/snmp.vue'
import Sql from './programItems/sql.vue'
import ResourceMeta from '@/app/components/resourceMeta/index.vue'
export default {
  name: 'programDetail',
  components: {
    Snmp,
    Shell,
    Sql,
    ResourceMeta
  },
  data() {
    return {
      id: null,
      root: "",
      properties: {},
      form: {
        id: null,
        name: "",
        label: "",
        type: "",
        script: "",
        attachment: "",
        parameters: {
          params: []
        },
        flag: "",
        description: "",
        programIndicatorDataList: []
      },
      activeNames: ['1', '2', '3'],
      table: [],
      tableConfig: {
        selectMode: "null",
        columns: [{ name: "resourceClass", label: "资源类型" },
        { name: "name", label: "指标标识", type: "router", router: { name: "metricsDetail", params: "id" } },
        { name: "label", label: "指标名称" },
        { name: "type", label: "指标分类", type: "enum", enum: "monitor_indicator_type" },
        { name: "description", label: "描述", sortable: false }],
        stripe: false
      },
      switchStatus: {}
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
  },
  methods: {
    getData() {
      programService.getProgramInfo(this.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          this.form.programIndicatorDataList = res.data.programIndicatorDataList? res.data.programIndicatorDataList: []
          if(this.form.programIndicatorDataList.length > 0) {
            this.form.programIndicatorDataList.forEach(item => {
              metricsService.getMetricsByResourceClassAndName(item.resourceClass, item.indicator).then(res => {
                if (res.status === 200) {
                  const metrics = res.data
                  item.indicatorLabel = metrics.label
                  if(!item.conditions || !item.conditions.filters || item.conditions.filters.length === 0) {
                    this.$set(this.switchStatus, item.resourceClass+'#'+item.indicator, false)
                  } else {
                    this.$set(this.switchStatus, item.resourceClass+'#'+item.indicator, true)
                  }
                } else {
                  this.$message.error(res.message);
                }
              })
              if(!this.properties[item.resourceClass]) {
                this.properties[item.resourceClass] = []
                let res = this.$store.getters.resourceMeta[item.resourceClass]
                if (JSON.stringify(res.properties) == "{}") {
                  this.$message.error(item.resourceClass + "里没有field值")
                } else {
                  for (var key in res.properties) {
                    this.properties[item.resourceClass].push({ label: res.properties[key].label, value: res.properties[key].name })
                  }
                }
              }
            })
          }
        } else {
          this.$message.error(res.message);
        }
      })
      metricsService.getMetricsByProgramId(this.id).then(res => {
        if (res.status === 200) {
          this.table = res.data ? res.data : {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$toPage({
        name: 'program'
      }, true)
    },
    goEdit() {
      this.$toPage({
        name: 'programEdit',
        params: {
          id: this.form.id
        }
      }, true)
    },
    switchIndicator(item) {
      if(!Object.hasOwn(this.switchStatus, item.resourceClass+'#'+item.indicator)) {
        this.$set(this.switchStatus, item.resourceClass+'#'+item.indicator, false)
      } else {
        this.switchStatus[item.resourceClass+'#'+item.indicator] = !this.switchStatus[item.resourceClass+'#'+item.indicator]
      }
    }
  },
};