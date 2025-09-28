<template>
  <hite-dialog
    title="计划停机时间日志"
    :visible.sync="visible"
    width="1000px"
    @close="handleClose"
  >
    <div class="log-dialog-container">
    </div>

    <div slot="footer" class="dialog-footer">
      <hite-button @click="handleClose">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
export default {
  name: "PlanDowntimeLogDialog",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    planDowntimeId: {
      type: [String, Number],
      default: null
    }
  },
  data() {
    return {
      logData: [],
    };
  },
  watch: {
    planDowntimeId: {
      handler(newVal) {
        if (newVal && this.visible) {
          this.loadLogData();
        }
      },
      immediate: true
    }
  },
  methods: {
    /**
     * 加载日志数据
     * @param {Object} config - 查询配置参数
     */
    loadLogData(config) {
      // 模拟日志数据加载
      // 实际开发中这里应该调用后端接口获取真实的日志数据
      setTimeout(() => {
        const mockLogs = [
          {
            id: 1,
            operateTime: "2023-10-01 09:00:00",
            operator: "admin",
            operateType: "创建",
            content: "创建计划停机时间：系统维护",
            result: "成功"
          },
          {
            id: 2,
            operateTime: "2023-10-01 10:30:00",
            operator: "admin",
            operateType: "修改",
            content: "修改计划停机时间：系统维护，更新结束时间",
            result: "成功"
          },
          {
            id: 3,
            operateTime: "2023-10-01 14:00:00",
            operator: "admin",
            operateType: "状态变更",
            content: "计划停机时间：系统维护，状态变更为进行中",
            result: "成功"
          },
          {
            id: 4,
            operateTime: "2023-10-01 16:00:00",
            operator: "admin",
            operateType: "状态变更",
            content: "计划停机时间：系统维护，状态变更为已完成",
            result: "成功"
          }
        ];

        this.logData = mockLogs;
      }, 300);

      /*
      // 实际接口调用示例（注释掉）
      planDowntimeService.queryLogs(this.planDowntimeId, config).then(res => {
        if (res.status === 200) {
          this.logData = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip("加载日志失败:" + res.message);
        }
      });
      */
    },

    /**
     * 关闭弹窗
     */
    handleClose() {
      this.$emit('update:visible', false);
    }
  }
};
</script>

<style lang="scss" scoped>
.log-dialog-container {
  padding: 20px 0;

  ::v-deep .hite-main-table {
    border: 1px solid #ebeef5;
    border-radius: 4px;
  }
}
</style>
