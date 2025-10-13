import planDowntimeService from "@/api/systemSetting/planDowntime/planDowntimeService.js";

export default {
  name: 'PlanDowntime',
  data() {
    return {
      page: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "plan_downtime_change"
        },
        columns: [
          { name: "name", label: "名称", width: 150 },
          { name: "planPeriod", label: "计划时段", width: 200 },
          { name: "startTime", label: "开始时间", type: Date, width: 180 },
          { name: "endTime", label: "结束时间", type: Date, width: 180 },
          { name: "reason", label: "停机原因", width: 200 },
          {
            name: "status",
            label: "状态",
            // type: "enum",
            // enum: "plan_downtime_status",
            width: 100
          }
        ],
        operation: {
          width: 200,
          actions: [
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              // permission: "system:planDowntime:edit",
              act: this.editPlanDowntime
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              // permission: "system:planDowntime:del",
              act: this.deleteSinglePlanDowntime
            },
            {
              name: "log",
              label: "日志",
              icon: "view",
              // permission: "system:planDowntime:log",
              act: this.viewLog
            }
          ]
        },
        sort: { column: 'startTime', order: 'desc' },
      }
    };
  },

  mounted() {
    this.loadPage();
  },

  methods: {
    /**
     * 加载计划停机时间列表数据
     * @param {Object} config - 查询配置参数
     */
    loadPage(config) {
      // 参考 column 的配置，在这里生成几条mock数据
      // 模拟API调用的延迟
      setTimeout(() => {
        // 生成mock数据
        const mockData = [
          {
            id: 1,
            name: "系统维护",
            planPeriod: "2023-10-01 00:00 ~ 2023-10-01 02:00",
            startTime: "2023-10-01 00:00:00",
            endTime: "2023-10-01 02:00:00",
            reason: "系统升级维护",
            status: "1" // 假设1表示"已计划"
          },
          {
            id: 2,
            name: "数据库备份",
            planPeriod: "2023-10-05 01:00 ~ 2023-10-05 03:00",
            startTime: "2023-10-05 01:00:00",
            endTime: "2023-10-05 03:00:00",
            reason: "定期数据库备份",
            status: "1"
          },
          {
            id: 3,
            name: "网络设备升级",
            planPeriod: "2023-10-10 22:00 ~ 2023-10-11 06:00",
            startTime: "2023-10-10 22:00:00",
            endTime: "2023-10-11 06:00:00",
            reason: "核心网络设备固件升级",
            status: "2" // 假设2表示"进行中"
          },
          {
            id: 4,
            name: "电力维护",
            planPeriod: "2023-10-15 00:00 ~ 2023-10-15 08:00",
            startTime: "2023-10-15 00:00:00",
            endTime: "2023-10-15 08:00:00",
            reason: "UPS系统维护",
            status: "3" // 假设3表示"已完成"
          }
        ];

        this.page = mockData;
        this.tableConfig.total = mockData.length;
      }, 500);

      /*
      planDowntimeService.queryPlanDowntime(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
      */
    },

    /**
     * 新增计划停机时间
     */
    addPlanDowntime() {
      this.$toPage({
        name: "planDowntimeAdd"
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
          id: row.id
        }
      });
    },

    /**
     * 删除单个计划停机时间
     * @param {Object} row - 要删除的行数据
     */
    deleteSinglePlanDowntime(row) {
      this.$hiteConfirm('确认删除该计划停机时间吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 模拟删除操作
        const index = this.page.findIndex(item => item.id === row.id);
        if (index > -1) {
          this.page.splice(index, 1);
          this.tableConfig.total = this.page.length;
          this.$message({
            message: '删除成功',
            type: 'success'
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
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },

    /**
     * 查看计划停机时间日志
     * @param {Object} row - 要查看日志的行数据
     */
    viewLog(row) {
      this.$message({
        message: '查看日志功能待实现，计划停机时间ID: ' + row.id,
        type: 'info'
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
          message: '请至少选择一条记录',
          type: 'warning'
        });
        return;
      }

      this.$hiteConfirm('确认删除选中的计划停机时间吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const ids = selection.map(item => item.id);
        // 模拟批量删除操作
        this.page = this.page.filter(item => !ids.includes(item.id));
        this.tableConfig.total = this.page.length;
        this.$message({
          message: '删除成功',
          type: 'success'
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
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    }
  }
};
