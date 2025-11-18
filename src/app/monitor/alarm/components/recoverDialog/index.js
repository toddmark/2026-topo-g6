import { recoverAlarm, recoverAllAlarm } from "./utils/request";

export default {
  name: "RecoverDialog",
  props: {
    title: {
      type: String,
      default: "恢复",
    },
    visible: {
      type: Boolean,
      default: false,
    },
    ids: {
      type: Array,
      default: () => [],
    },
    tip: {
      type: String,
      default: "是否恢复所选告警？",
    },
    recoverAll: {
      type: Boolean,
      default: false,
    },
    alarmType: {
      type: String,
    },
  },
  data() {
    return {
      form: {
        deleted: false,
      },
      confirmLoading: false,
    };
  },
  methods: {
    clickDeleteTip() {
      this.form.deleted = !this.form.deleted;
    },
    async confirm() {
      const { ids, recoverAll, alarmType } = this;
      const { deleted } = this.form;

      let success = false;
      let message = "";

      this.confirmLoading = true;
      // 恢复全部
      if (recoverAll) {
        // 恢复部分
        const result = await recoverAllAlarm({ alarmType, deleted });

        success = result.success;
        message = result.message;
      } else {
        // 恢复部分
        const result = await recoverAlarm({
          alarmIds: ids.join(","),
          deleted,
        });

        success = result.success;
        message = result.message;
      }

      this.confirmLoading = false;

      if (success) {
        this.$success("操作成功");
        this.$emit("success");
        this.close();
      } else {
        this.$errorTip("操作失败" + (message ? `：${message}` : ""));
      }
    },
    close() {
      this.$emit("close");
    },
  },
};
