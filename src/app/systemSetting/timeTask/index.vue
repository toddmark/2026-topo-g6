<template>
  <div class="container reportRule-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="getTaskRecordList"
        >
          <template #headers>
            <hite-button permission="report:rule:add" @click="addTimeTask"
              >新增</hite-button
            >
            <hite-button permission="report:rule:del" @click="batchDelTimeTask"
              >删除</hite-button
            >
          </template>
          <template v-slot:row="data">
            <hite-enum
              v-if="data.column.name === 'enable'"
              :class="getRuleStatusColor(data.row.enable)"
              :value="data.row.enable"
              enum="report_rule_status"
            ></hite-enum>
            <hite-enum
              v-if="data.column.name == 'status'"
              :class="getExecStatusColor(data.row.status)"
              :value="data.row.status"
              enum="report_exec_status"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script>
import timeTaskService from "@/api/systemSetting/timetTask/timeTaskService";

export default {
  name: "",
  data() {
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "report_rule_change",
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == "status") {
            if (row.status == "0") {
              return { color: "#67C8FF" };
            } else if (row.status == "1") {
              return { color: "#FFF84F" };
            } else if (row.status == "2") {
              return { color: "#59E443" };
            } else if (row.status == "3") {
              return { color: "#E46043" };
            }
          } else if (column.property == "enable") {
            if (row.enable == "1") {
              return { color: "#59E443" };
            } else {
              return { color: "#E46043" };
            }
          }
        },
        columns: [
          {
            name: "label",
            label: "规则名称",
            width: 120,
            type: "router",
            router: { name: "timeTaskView", params: "id" },
          },
          // { name: "category", label: "报表类型", type:"enum", enum: "report_category", width:80},
          {
            name: "mode",
            label: "执行方式",
            type: "enum",
            enum: "report_exec_mode",
            width: 100,
            widthFixed: true,
          },
          {
            name: "nextTime",
            label: "下次执行时间",
            width: 180,
            widthFixed: true,
          },
          {
            name: "lastTime",
            label: "最近执行时间",
            width: 180,
            widthFixed: true,
          },
          {
            name: "status",
            label: "最近执行状态",
            type: "template",
            enum: "report_exec_status",
            width: 130,
            widthFixed: true,
          },
          { name: "updatedBy", label: "执行人", width: 100, widthFixed: true },
          {
            name: "updatedTime",
            label: "更新时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "enable",
            label: "管理状态",
            type: "template",
            enum: "report_rule_status",
            width: 120,
            widthFixed: true,
          },
        ],
        operation: {
          width: 150,
          actions: [
            {
              name: "gen",
              label: "执行",
              icon: "gen-report",
              permission: "report:rule:exec",
              act: this.execReportRule,
            },
            {
              name: "start",
              label: "启用",
              icon: "start",
              permission: "report:rule:enable",
              act: this.enDisableReportRule,
              hide: true,
              validate: (row, index) => {
                return row.enable == "2";
              },
            },
            {
              name: "stop",
              label: "停用",
              icon: "stop",
              permission: "report:rule:enable",
              act: this.enDisableReportRule,
              hide: true,
              validate: (row, index) => {
                return row.enable == "1";
              },
            },
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              permission: "report:rule:edit",
              act: this.reportRuleEdit,
              validate: (row, index) => {
                return row.enable == "2";
              },
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              permission: "report:rule:del",
              act: this.delReportRule,
              validate: (row, index) => {
                return row.enable == "2";
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
    };
  },
  mounted() {},
  methods: {
    getRuleStatusColor(status) {
      if (status == "1") {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getExecStatusColor(status) {
      if (status == "0") {
        return "blue-column";
      } else if (status == "1") {
        return "yellow-column";
      } else if (status == "2") {
        return "green-column";
      } else if (status == "3") {
        return "red-column";
      }
    },
    getTaskRecordList(config) {
      timeTaskService.getPlanPage(config).then((res) => {
        this.page = res.data.rows;
        this.tableConfig.total = res.data.total;
      });
    },
    addTimeTask() {
      this.$toPage({
        name: "timeTaskAdd",
      });
    },

    editTimeTask({ id }) {
      this.$toPage({
        name: "timeTaskEdit",
        params: {
          id,
        },
      });
    },

    batchDelTimeTask() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      selection = selection.filter((sel) => sel.enable == "2");
      if (selection.length === 0) {
        this.$message({
          message: "没有停用规则，不能进行删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.multipleSelection = selection.map((item) => item.id);
          reportRuleService
            .delReportRule(this.multipleSelection)
            .then((res) => {
              if (res.status === 200) {
                // this.$message({
                //   message: '删除成功',
                //   type: 'success'
                // });
                this.$deleteInfo(res.data);
              } else {
                // this.$message({
                //   message: '删除失败:'+res.message,
                //   type: 'error'
                // });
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
  },
};
</script>

<style lang="scss" scoped>
</style>
