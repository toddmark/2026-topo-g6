import healthRuleService from '@/api/operation/healthRuleService.js';
export default {
  name: 'healthRules',
  components: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: 'health_rule_change'
        },
        columns: [
          {
            name: "label",
            label: "规则名称",
            type: "router",
            router: {name: "healthRuleView", params: "id"}
          },
          {
            name: "status",
            label: "执行状态",
            type: "template",
            options:[{ value: '0', label: '执行失败' }, {value:'1', label: '未执行' }, { value: '2', label: '进行中' }],
            width: 120,
            widthFixed: true,
          },
          {name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true},
          {name: "description", label: "描述"}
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
                return row.status !== "2"; //非执行中
              }
            },
            {
              name: "edit", label: "编辑", icon: "edit", permission: "health:rule:edit", act: this.editRule, validate: (row) => {
                return row.status !== "2" && row.flag === "1"; //非执行中 且 自定义
              }
            },
            {
              name: "del", label: "删除", icon: "delete", permission: "health:rule:del", act: this.delRule, validate: (row) => {
                return row.status !== "2" && row.flag === "1"; //非执行中 且 自定义
              }
            }
          ]
        },
        sort: {column: 'updatedTime', order: 'desc'},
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
      this.$hiteConfirm('确认删除吗?', '提示', {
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
      this.$hiteConfirm('确认执行吗?', '提示', {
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
      if(status==='0'){
        return "failed"
      } else if(status==='1'){
        return "succeed";
      } else {
        return "executing";
      }
    },
    refreshData() {
      this.tableConfig.pageNum = 1
      this.$refs.table && this.$refs.table.reloadData()
    }
  }
}
