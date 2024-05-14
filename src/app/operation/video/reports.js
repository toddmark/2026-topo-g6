import healthReportService from "@/api/operation/healthReportService.js";

export default {
  name: "healthReports",
  components: {},
  computed: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        columns: [
          {
            name: "label",
            label: "报告名称",
            type: "template",
            router: { name: "videoReportView", params: "id" },
          },
          { name: "healthRuleLabel", label: "健康规则", search: false },
          { name: "reportTime", label: "生成时间", type: Date },
          { name: "duration", label: "总耗时(秒)", search: false },
          {
            name: "status",
            label: "执行结果",
            type: "template",
            options: [
              { value: "0", label: "失败" },
              { value: "1", label: "成功" },
              { value: "2", label: "执行中" },
            ],
          },
        ],
        operation: {
          width: 60,
          actions: [
            // {name: "view", label: "查看", icon: "eye-open", act: this.viewReport},
            {
              name: "del",
              label: "删除",
              icon: "delete",
              permission: "health:report:del",
              act: this.delReport,
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      multipleSelection: [],
    };
  },
  created() {},
  methods: {
    queryReports(config) {
      healthReportService.queryReports(config).then((res) => {
        console.log("🚀 ~ healthReportService.queryReports ~ config:", config);
        if (res.status === 200) {
          res.data.rows.forEach((row) => {
            if (row.duration <= 0) {
              row.duration = 1;
            }
          });
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    del(ids) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          healthReportService.delReport(ids).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
              this.$errorTip("删除失败:" + res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    delReport(row) {
      this.del(row.id);
    },
    batchDelReports() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      this.del(selection.map((item) => item.id));
    },
    viewReport(row) {
      this.$toPage({
        name: "videoReportView",
        params: {
          id: row.id,
        },
      });
    },
    changeStatusColor(status) {
      if (status === "0") {
        return "failed";
      } else if (status === "1") {
        return "succeed";
      } else {
        return "executing";
      }
    },
    refreshData() {
      this.$refs.table && this.$refs.table.reloadData();
    },
  },
};
