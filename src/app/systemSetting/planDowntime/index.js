import planDowntimeService from "@/api/systemSetting/planDowntime/planDowntimeService.js";

export default {
  name: "PlanDowntime",
  data() {
    return {
      page: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "shutdown_plan",
        },
        columns: [
          { name: "name", label: "名称", width: 150 },
          {
            name: "planPeriod",
            label: "计划时段",
            type: "template",
            width: 300,
          },
          { name: "startExecTime", label: "开始时间", type: Date, width: 180 },
          { name: "endExecTime", label: "结束时间", type: Date, width: 180 },
          { name: "reason", label: "停机原因", width: 200 },
          {
            name: "status",
            label: "状态",
            type: "template",
            width: 100,
          },
        ],
        operation: {
          width: 200,
          actions: [
            {
              name: "start",
              label: "启动",
              icon: "&#xe6d3;",
              act: this.start,
              hide: true,
              validate: (row, index) => {
                return row.status === 0;
              },
            },
            {
              name: "stop",
              label: "停止",
              icon: "&#xe6a5;",
              act: this.stop,
              hide: true,
              validate: (row, index) => {
                return row.status === 1;
              },
            },
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              // permission: "system:planDowntime:edit",
              act: this.editPlanDowntime,
              hide: true,
              validate: (row) => {
                //0：未开始，1：运行中，2：已完成
                return row.status !== 2;
              },
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              // permission: "system:planDowntime:del",
              act: this.deleteSinglePlanDowntime,
              hide: true,
              validate: (row) => {
                //0：未开始，1：运行中，2：已完成
                return row.status !== 2;
              },
            },
            {
              name: "log",
              label: "日志",
              icon: "&#xe6cf",
              // permission: "system:planDowntime:log",
              act: this.viewLog,
              hide: true,
              validate: (row) => {
                //0：未开始，1：运行中，2：已完成
                return row.status === 2;
              },
            },
          ],
        },
        sort: { column: "startTime", order: "desc" },
      },
    };
  },

  mounted() {},

  methods: {
    /**
     * 加载计划停机时间列表数据
     * @param {Object} config - 查询配置参数
     */
    loadPage(config) {
      planDowntimeService.queryShutdownPlanPage(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },

    /**
     * 新增计划停机时间
     */
    addPlanDowntime() {
      this.$toPage({
        name: "planDowntimeAdd",
      });
    },

    /**
     * 编辑计划停机时间
     * @param {Object} row - 要编辑的行数据
     */
    editPlanDowntime(row) {
      this.$toPage({
        name: "planDowntimeEdit",
        params: {
          id: row.id,
        },
      });
    },

    /**
     * 删除单个计划停机时间
     * @param {Object} row - 要删除的行数据
     */
    deleteSinglePlanDowntime(row) {
      this.$hiteConfirm("确认删除该计划停机时间吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // 模拟删除操作
          const index = this.page.findIndex((item) => item.id === row.id);
          if (index > -1) {
            this.page.splice(index, 1);
            this.tableConfig.total = this.page.length;
            this.$message({
              message: "删除成功",
              type: "success",
            });
          }

          /*
        planDowntimeService.deletePlanDowntime([row.id]).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.loadPage();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        });
        */
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消删除",
          });
        });
    },

    /**
     * 查看计划停机时间日志
     * @param {Object} row - 要查看日志的行数据
     */
    viewLog(row) {
      this.$message({
        message: "查看日志功能待实现，计划停机时间ID: " + row.id,
        type: "info",
      });
      // TODO: 实现日志查看功能
      // this.$toPage({
      //   name: "planDowntimeLog",
      //   params: {
      //     id: row.id
      //   }
      // });
    },

    /**
     * 批量删除计划停机时间
     */
    deletePlanDowntime() {
      const selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条记录",
          type: "warning",
        });
        return;
      }

      this.$hiteConfirm("确认删除选中的计划停机时间吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          const ids = selection.map((item) => item.id);
          // 模拟批量删除操作
          this.page = this.page.filter((item) => !ids.includes(item.id));
          this.tableConfig.total = this.page.length;
          this.$message({
            message: "删除成功",
            type: "success",
          });

          /*
        planDowntimeService.deletePlanDowntime(ids).then(res => {
          if (res.status === 200) {
            this.$batchInfo({ data: res.data, type: "删除" });
            this.loadPage();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        });
        */
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消删除",
          });
        });
    },
    getStatusColor(status) {
      //0：未开始，1：运行中，2：已完成
      switch (status) {
        case 0:
          return "gray-column";
        case 1:
          return "yellow-column";
        case 2:
          return "green-column";
        default:
          return "gray-column";
      }
    },
    formatTime(time) {
      return this.__formatTime(time);
    },
    start(row) {
      planDowntimeService.startShutdownPlan(row.id).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "启动成功",
            type: "success",
          });
        }
      });
    },
    stop(row) {
      planDowntimeService.stopShutdownPlan(row.id).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "停止成功",
            type: "success",
          });
        } else {
          this.$errorTip("停止失败:" + res.message);
        }
      });
    },
  },
};
