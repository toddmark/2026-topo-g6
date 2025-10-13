<template>
  <el-dialog
    :title="`计划停机时间日志 - ${planName}`"
    :visible.sync="dialogVisible"
    width="70%"
    :before-close="handleClose"
  >
    <hite-static-table :value="logData" :config="logTableConfig" style="padding: 10px;">
    </hite-static-table>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">关 闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import planDowntimeService from "@/api/systemSetting/planDowntime/planDowntimeService.js";
export default {
  name: "PlanDowntimeLogDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    planId: {
      type: [String, Number],
      default: null,
    },
    planName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      dialogVisible: this.visible,
      logData: [],
      logTableConfig: {
        selectMode: false,
        columns: [
          {
            label: "执行时间",
            name: "executeTime",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            label: "执行人",
            name: "executor",
            width: 100,
            widthFixed: true,
          },
          {
            label: "内容",
            name: "content",
          },
        ],
      },
    };
  },
  watch: {
    visible(newVal) {
      this.dialogVisible = newVal;
      if (newVal) {
        this.loadLogData();
      }
    },
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("update:visible", false);
    },
    formatTime(time) {
      if (!time) return "";
      const date = new Date(time);
      return `${date.getFullYear()}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, "0")}-${date.getDate().toString().padStart(2, "0")} ${date
        .getHours()
        .toString()
        .padStart(2, "0")}:${date
        .getMinutes()
        .toString()
        .padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}`;
    },
    loadLogData() {
      planDowntimeService.getShutdownPlanLog(this.planId).then((res) => {
        if (res.status === 200) {
          this.logData = res.data;
        }
      });
    },
  },
};
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}
</style>
