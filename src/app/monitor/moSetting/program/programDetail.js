import programService from '@/api/monitor/moSetting/program/programService'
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
    },
    goback() {
      this.$router.go(-1)
    },
  },
};