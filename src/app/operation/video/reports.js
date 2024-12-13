import videoReportService from "@/api/operation/videoReportService.js";
import videoRuleService from "@/api/operation/videoRuleService";

export default {
  name: "videoReports",
  components: {},
  computed: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: ['camera_inspect_rule','camera_inspect_record']
        },
        columns: [
          {
            name: "label",
            label: "报告名称",
            type: "template",
            router: { name: "videoReportView", params: "id" },
          },
          { name: "ruleName", label: "诊断规则", search: false, type: "template" },
          { name: "createdTime", label: "生成时间", type: Date, width: 180, widthFixed: true },
          { name: "duration", label: "总耗时(秒)", search: false, width: 180, widthFixed: true },
          {
            name: "progress",
            label: "执行结果",
            type: "template",
            options: [
              { value: 0, label: "执行中" },
              { value: 1, label: "成功" },
              { value: 2, label: "失败" },
            ],
            width: 100,
            widthFixed: true,
          },
        ],
        operation: {
          width: 60,
          actions: [
            {
              name: "del",
              label: "删除",
              icon: "delete",
              permission: "video:report:del",
              act: this.delReport,
            },
          ],
        },
        sort: { column: "createdTime", order: "desc" },
      },
      page: [],
      multipleSelection: [],
    };
  },
  created() {},
  methods: {
    queryReports(config) {
      videoReportService.queryRecordList(config).then((res) => {
        if (res.status === 200) {
          res.data.rows.forEach((row) => {
            if(row.endTime && row.createdTime) {
              this.$set(row, 'duration', parseInt((row.endTime - row.createdTime) / 1000))
            } else {
              this.$set(row, 'duration', null)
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
          videoReportService.deleteRecord(ids).then((res) => {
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
      if (status === 0) {
        return "executing";
      } else if (status === 1) {
        return "succeed";
      } else {
        return "failed";
      }
    },
    refreshData() {
      this.$refs.table && this.$refs.table.reloadData();
    },
    viewRule(row) {
      videoRuleService.getRule(row.ruleId).then((res) => {
        if (res.status === 200) {
          if(res.data) {
            this.$toPage({
              name: "videoRuleDetail",
              params: {
                id: row.ruleId,
              },
            });
          } else {
            this.$message.warning("该视频诊断规则已删除");
          }
        } else {
          this.$errorTip(res.message)
        }
      });
    }
  },
};
