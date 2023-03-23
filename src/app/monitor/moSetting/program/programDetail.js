import programService from '@/api/monitor/moSetting/program/programService'
import metricsService from '@/api/monitor/moSetting/metrics/metricsService'
import Shell from './programItems/shell.vue'
import Snmp from './programItems/snmp.vue'
import Sql from './programItems/sql.vue'
export default {
  name: 'programDetail',
  components: {
    Snmp,
    Shell,
    Sql
  },

  data() {
    return {
      id: null,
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
        description: ""
      },
      activeNames: ['1', '2', '3'],
      table: [],
      tableConfig: {
        selectMode: "null",
        columns: [{ name: "resourceClass", label: "资源类型"},
        { name: "name", label: "指标标识", type: "router", router: { name: "metricsDetail", params: "id" }  },
        { name: "label", label: "指标名称" },
        { name: "type", label: "指标分类",type: "enum", enum: "monitor_indicator_type" },
        { name: "description", label: "描述", sortable: false }],
        stripe: false
      },

    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
  },
  activated() {
    this.getData()
  },

  methods: {
    getData() {
      programService.getProgramInfo(this.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
        } else {
          this.$message.error(res.message);
        }
      })
      metricsService.getMetricsByProgramId(this.id).then(res => {
        if (res.status === 200) {
          this.table = res.data ? res.data : {}
        } else {
          debugger
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    goEdit() {
      this.$toPage({
        name: 'programEdit',
        params: {
          id: this.form.id
        }
      })
    },
  },
};