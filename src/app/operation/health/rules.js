import healthRuleService from '@/api/operation/healthRuleService.js';
import './mock.js';

export default {
  name: 'healthRules',
  components: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        columns: [
          {
            name: "label",
            label: "规则名称",
            type: "router",
            width: 120,
            router: {name: "healthRuleView", params: "id"}
          },
          {
            name: "status",
            label: "执行状态",
            type: "template",
            enum: "health_rule_status",
            width: 120,
            widthFixed: true
          },
          {name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true},
          {name: "description", label: "描述", width: 180}
        ],
        operation: {
          width: 120,
          actions: [
            {
              name: "execute",
              label: "执行",
              icon: "&#xe630;",
              permission: "health:rule:exec",
              act: this.executeRule,
              validate: (row) => {
                return row.status === "1"; //未执行
              }
            },
            {
              name: "edit", label: "编辑", icon: "edit", permission: "health:rule:edit", act: this.editRule, validate: (row) => {
                return row.status === "1" && row.flag === "1"; //未执行 且 自定义
              }
            },
            {
              name: "del", label: "删除", icon: "delete", permission: "health:rule:del", act: this.delRule, validate: (row) => {
                return row.status === "1" && row.flag === "1"; //未执行 且 自定义
              }
            }
          ]
        },
        sort: {column: 'created', order: 'desc'},
      },
      page: [],
      multipleSelection: []
    }
  },
  computed: {},
  created() {

  },
  mounted() {

  },
  methods: {
    queryRules(config) {
      healthRuleService.queryRules(config).then(res => {
        if (res.status === 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    del(ids) {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        healthRuleService.delRule(ids).then(res => {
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
    delRule(row) {
      this.del(row.id);
    },
    batchDelRules() {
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
    executeRule(row) {
      this.$confirm('确认执行吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        healthRuleService.executeRule(row.id).then(res => {
          if (res.status === 200) {
            this.$success();
            this.$refs.table.reloadData();
          } else {
            this.$errorTip("执行失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    addRule() {
      this.$toPage({
        name: 'healthRuleAdd'
      }, true)
    },
    editRule(row) {
      this.$toPage({
        name: 'healthRuleEdit',
        params: {
          id: row.id
        }
      }, true)
    },
    changeStatusColor(status) {
      return status === "1" ? "not-executed" : "executing";
    }
  }
}
