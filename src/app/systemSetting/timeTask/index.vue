<template>
  <div class="container reportRule-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="getTaskPlanList"
        >
          <template #headers>
            <hite-button key="add" permission="sso:timeTask:add" @click="addTimeTask"
              >新增</hite-button
            >
            <hite-button key="delete" permission="sso:timeTask:del" @click="batchDelTimeTask"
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
              enum="monitor_state"
              :value="data.row.status"
            ></hite-enum>
            <div v-if="data.column.name === 'executeTimes'">
              <p>成功{{ data.row.succeedTime }} &emsp; 失败{{ data.row.failedTime }}</p>
            </div>
            <hite-enum
              v-if="data.column.name == 'executeStatus'"
              :class="getResultExec(data.row.executeStatus)"
              :value="data.row.executeStatus"
              :options="[
                { label: '执行中', value: 0 },
                { label: '成功', value: 1 },
                { label: '失败', value: 2 },
                { label: '中断', value: 3 },
              ]"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog
      title="执行记录"
      :visible.sync="dialogRecord"
      width="1000px"
      @close="closeRecord"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            ref="recordTable"
            v-model="recordTableConfig"
            :page="recordPage"
            :searchBar="false"
            v-loading="loading"
            @load="getRecordList"
          >
            <template #headers>
              <hite-button
                permission="sso:timeTaskRecord:del"
                @click="batchDelTimeTask"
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
              <div
                v-if="data.column.name === 'result'"
                class="white-space"
                danger
                v-html="data.row.result"
              ></div>
              <hite-enum
                v-if="data.column.name == 'status'"
                :class="getResultExec(data.row.status)"
                :value="data.row.status"
                :options="[
                  { label: '执行中', value: 0 },
                  { label: '成功', value: 1 },
                  { label: '中断', value: 2 },
                  { label: '失败', value: 3 },
                ]"
              ></hite-enum>
              <div v-if="data.column.name === 'duration'">
                {{ durationTime(data.row.finishedTime, data.row.executeTime) }}
              </div>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeRecord">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import timeTaskService from "@/api/systemSetting/timeTask/timeTaskService";
import TimeTaskRecord from "../timeTaskRecord/index.vue";

export default {
  name: "",
  components: {
    TimeTaskRecord,
  },
  data() {
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "task_plan",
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
            label: "名称",
            width: 120,
            type: "router",
            router: { name: "timeTaskView", params: "id" },
          },
          // {
          //   name: "type",
          //   label: "分类",
          //   width: 100,
          //   widthFixed: true,
          // },
          {
            name: "cron",
            label: "周期",
            width: 150,
            widthFixed: true,
          },
          {
            name: "status",
            label: "状态",
            type: "template",
            enum: "monitor_state",
            width: 80,
            widthFixed: true,
          },
          {
            name: "executeTimes",
            type: "template",
            label: "执行次数",
            width: 140,
            widthFixed: true,
            sortable: false,
            search: false,
          },
          {
            name: "executeTime",
            label: "上次执行时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "executeStatus",
            label: "上次执行结果",
            type: "template",
            options: [
              { label: "执行中", value: 0 },
              { label: "成功", value: 1 },
              { label: "中断", value: 2 },
              { label: "失败", value: 3 },
            ],
            width: 150,
            widthFixed: true,
          },
          {
            name: "nextExecuteTime",
            label: "下次执行时间",
            type: Date,
            width: 150,
            widthFixed: true,
          },
          { name: "executor", label: "执行人", width: 100, widthFixed: true },
        ],
        operation: {
          width: 155,
          actions: [
            {
              name: "gen",
              label: "执行",
              icon: "gen-report",
              permission: "sso:timeTask:exec",
              act: this.execTaskPlan,
            },
            {
              name: "recordList",
              label: "执行记录",
              icon: "&#xe6cf;",
              permission: "sso:timeTaskRecord:view",
              act: this.checkRecord,
            },
            {
              name: "start",
              label: "启用",
              icon: "start",
              permission: "sso:timeTask:enable",
              act: this.updateStatus,
              hide: true,
              validate: (row, index) => {
                return row.status === '0';
              },
            },
            {
              name: "stop",
              label: "停用",
              icon: "stop",
              permission: "sso:timeTask:enable",
              act: this.updateStatus,
              hide: true,
              validate: (row, index) => {
                return row.status === '1';
              },
            },
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              permission: "sso:timeTask:edit",
              act: this.goEdit,
              validate: (row, index) => {
                return row.status.toString() === '0';
              },
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              permission: "sso:timeTask:del",
              act: this.delTimeTask,
              validate: (row, index) => {
                return row.status.toString() === '0';
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      dialogRecord: false,
      filter: null,
      recordTableConfig: {
        propHeight: 500,
        selectMode: this.searchBar ? "multi" : false,
        refresh: {
          topics: "task_record",
        },
        columns: [
          // {
          //   name: "label",
          //   label: "名称",
          //   width: 120,
          //   widthFixed: true,
          // },
          {
            name: "planLabel",
            label: "任务名称",
            width: 100,
            widthFixed: true,
          },
          {
            name: "executeTime",
            label: "执行时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "finishedTime",
            label: "完成时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "duration",
            type: "template",
            label: "耗时",
            width: 150,
            search: false,
          },
          {
            name: "result",
            type: "template",
            label: "执行结果",
            width: 150,
          },
          {
            name: "executor",
            label: "执行人",
            width: 100,
            widthFixed: true,
          },
          // {
          //   name: "status",
          //   label: "状态",
          //   type: "template",
          //   width: 80,
          //   widthFixed: true,
          // },
        ],
        operation: {
          actions: [
            {
              name: "downloadWord",
              label: "下载",
              permission: "sso:timeTaskRecord:view",
              icon: "&#xe6a9;",
              act: this.download,
              hide: false,
              validate: (row, index) => {
                return !!row.resultAtt;
              },
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              permission: "sso:timeTaskRecord:del",
              act: this.deleteItem,
            },
          ],
        },
        sort: { column: "finishedTime", order: "desc" },
      },
      recordPage: [],
      currentTaskRow: null,
      loading: false,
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
        return "red-column";
      } else if (status == "1") {
        return "green-column";
      }
    },

    getResultExec(value) {
      const result = {
        0: "blue-column",
        1: "green-column",
        2: "red-column",
        3: "yellow-column",
      };
      return result[value];
    },

    getTaskPlanList(config) {
      timeTaskService.getPlanPage(config).then((res) => {
        if (res.status) {
          this.page = res.data.rows.map((item) => ({
            ...item,
            status: item.status.toString(),
          }));
          this.tableConfig.total = res.data.total;
        }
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

    delTimeTask({ id }) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        timeTaskService.delTaskPlan([id]).then((res) => {
          if (res.status === 200) {
            this.$success(res.message);
          }
        });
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

      selection = selection.filter((sel) => sel.status === '0');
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
          timeTaskService.delTaskPlan(this.multipleSelection).then((res) => {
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

    execTaskPlan(row) {
      timeTaskService.executeTaskPlan(row.id, row.samplingAppId).then((res) => {
        if (res.status === 200) {
          this.$success(res.message);
        } else {
          this.$errorTip(res.message);
        }
      });
    },

    checkRecord(row) {
      this.currentTaskRow = row;
      this.dialogRecord = true;
      this.filter = {
        pageNum: 1,
        pageSize: 15,
        filters: [
          {
            column: "planId",
            comparison: "EQ",
            params: row.id,
            condition: "AND",
            enumMultiple: false,
            meta: false,
          },
        ],
        order: "",
        sort: { column: "finishedTime", order: "desc" },
      };
      this.getRecordList(this.filter);

    },
    getRecordList(config) {
      this.loading = true;
      if (config.filters?.length === 0) {
        console.log(`☢️ ~ getRecordList ~ config:`, config)
        config.filters = this.filter.filters;
      }
      timeTaskService.getTaskRecordPage(config).then((res) => {
        this.loading = false;
        if (res.status === 200) {
          this.recordPage = res.data.rows;
          this.recordTableConfig.total = res.data.total;
        }
      });
    },

    updateStatus(row) {
      timeTaskService
        .updateStatusTaskPlan(row.id, { status: row.status === '0' ? 1 : 0 })
        .then((res) => {
          if (res.status === 200) {
            this.$success(res.message);
          }
        });
    },

    goEdit(row) {
      this.$toPage({
        name: "timeTaskEdit",
        params: {
          id: row.id,
        },
      });
    },

    durationTime(finishedTime, executeTime) {
      let value = (finishedTime - executeTime) / 1000;
      if (value < 0 || isNaN(value)) {
        value = 0;
      }
      if (value === 0) {
        value = 1;
      }
      return value + "秒";
    },

    closeRecord() {
      this.dialogRecord = false;
      this.recordPage = [];
    },

    deleteItem(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        timeTaskService.delTaskRecord([row.id]).then((res) => {
          if (res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.checkRecord(this.currentTaskRow);
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
          }
        });
      });
    },

    download(row) {
      timeTaskService.downloadRecord(row.id);
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
