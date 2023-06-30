import auditService from "@/api/systemSetting/audit/auditService";
export default {
  name: 'audit',
  created() {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "null",
        refresh: {
          topics: "log_change"
        },
        columns: [{ name: "bizType", label: "业务", width: 10, sortable: false },
        { name: "module", label: "模块", width: 10 },
        { name: "operator", label: "账户", width: 10 },
        { name: "time", label: "时间",type: Date, width: 20 },
        { name: "action", label: "动作", width: 5 },
        { name: "content", label: "内容", width: 25 }],
        sort: { column: 'time', order: 'desc' },
        stripe: false
      },
      page: [],
    };
  },
  methods: {
    loadPage(config) {
      auditService.queryAudit(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    
  },
};