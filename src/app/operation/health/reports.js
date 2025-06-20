import healthReportService from '@/api/operation/healthReportService.js'
import { tryParse } from "@/utils/index.js";

export default {
  name: 'healthReports',
  components: {},
  computed: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: ['health_rule_change','health_report_change']
        },
        columns: [
          {name: "label", label: "报告名称", type: "template", router: {name: "healthReportView", params: "id"}},
          {name: "healthRuleLabel", label: "健康规则",type: "template", router: {name: "healthRuleView", params: "healthRuleId"}, search: false,sortable: false},
          {name: "score", label: "健康度", search: false, width: 100, widthFixed: true},
          {name: "duration", label: "耗时(秒)", search: false, width: 180, widthFixed: true},
          {name: "reportTime", label: "生成时间", type: Date, width: 180, widthFixed: true},
          {
            name: "status",
            label: "执行结果",
            type: "template",
            options: [{value: '0', label: '失败'}, {value: '1', label: '成功'}, {value: '2', label: '执行中'}],
            width: 100,
            widthFixed: true,
          },
        ],
        operation: {
          width: 60,
          actions: [
            // {name: "view", label: "查看", icon: "eye-open", act: this.viewReport},
            {name: "del", label: "删除", icon: "delete", permission: "health:report:del", act: this.delReport}
          ]
        },
        sort: {column: 'updatedTime', order: 'desc'},
      },
      page: [],
      multipleSelection: []
    }
  },
  created() {

  },
  methods: {
    queryReports(config) {
      healthReportService.queryReports(config).then(res => {
        if (res.status === 200) {
          res.data.rows.forEach(row => {
            if (row.duration <= 0) {
              row.duration = 1;
            }
            row.score = Math.ceil(row.score);
          });
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    del(ids) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        healthReportService.delReport(ids).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    delReport(row) {
      this.del(row.id);
    },
    batchDelReports() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return;
      }
      this.del(selection.map(item => item.id));
    },
    viewReport(row) {
      this.$toPage({
        name: 'healthReportView',
        params: {
          id: row.id
        }
      })
    },
    viewRule(row) {
      this.$toPage({
        name: 'healthRuleViewReport',
        params: {
          id: row.healthRuleId,
          reportId: row.id,
        }
      })
    },
    changeStatusColor(status) {
      if (status === '0') {
        return "failed"
      } else if (status === '1') {
        return "succeed";
      } else {
        return "executing";
      }
    },
    getHealthRuleLabel({ row }) {
      let label = "";
      const { healthRuleLabel } = row;

      if (healthRuleLabel) {
        label = healthRuleLabel;
      } else {
        const ruleInfo = tryParse(row.ruleInfo);
        label = ruleInfo.label;
      }

      return label;
    },
    refreshData() {
      this.$refs.table && this.$refs.table.reloadData()
    }
  }
}
