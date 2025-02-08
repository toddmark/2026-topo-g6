<template>
  <div class="container reportRule-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          :searchBar="searchBar"
          @load="getTaskRecordList"
          v-loading="loading"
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
  </div>
</template>

<script>
import timeTaskService from "@/api/systemSetting/timetTask/timeTaskService";

export default {
  name: "TaskRecord",
  props: {
    searchBar: {
      type: Boolean,
      default: true,
    },
    filter: {
      type: Object,
      default: () => {
        return null;
      },
    },
    onlyLast: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      page: [],
      tableConfig: {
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
              disabled: this.onlyLast,
              act: this.deleteItem,
            },
          ],
        },
        sort: { column: "finishedTime", order: "desc" },
      },
      loading: false,
    };
  },

  mounted() {},

  methods: {
    getResultExec(value) {
      const result = {
        0: "blue-column",
        1: "green-column",
        2: "red-column",
        3: "yellow-column",
      };
      return result[value];
    },

    getTaskRecordList(config) {
      this.loading = true;
      if (this.filter) {
        config.filters.push({ ...this.filter });
      }
      timeTaskService.getTaskRecordPage(config).then((res) => {
        this.loading = false;
        if (res.status === 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
          if (this.onlyLast) {
            this.page = [this.page[0]];
          }
        }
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

      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.multipleSelection = selection.map((item) => item.id);
          this.deleteItem(this.multipleSelection);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },

    deleteItem(ids) {
      if (!ids.length) {
        // 单行删除逻辑
        ids = [ids.id];
      }

      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        timeTaskService.delTaskRecord(ids).then((res) => {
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
      });
    },

    download(row) {
      timeTaskService.downloadRecord(row.id);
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
  },
};
</script>

<style lang="scss" scoped>
.white-space {
  white-space: pre-line;
}
</style>
