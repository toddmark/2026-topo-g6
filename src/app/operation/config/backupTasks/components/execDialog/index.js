import configBackupRuleService from "@/api/operation/configBackupRuleService";
import { getArray } from "@/utils/index";
import TaskResourceTable from "../taskResourceTable/index.vue";
import { getExecDialog } from "../../utils/config";
import { getPercentageFromResourceList, getProgressData } from "./utils/index";

export default {
  name: "ExecDialog",
  components: { TaskResourceTable },
  props: {
    dialog: {
      type: Object,
      default: () => getExecDialog(),
    },
  },
  data() {
    return {
      selection: [],
      btnLoading: false,
      progressData: getProgressData(),
      completed: false,
    };
  },
  computed: {
    ifIdle() {
      return this.dialog.row.status !== "1";
    },
    ifShowProgress() {
      const resourceList = getArray(this.dialog.resourceList);
      return (
        this.dialog.showBtn &&
        !this.ifIdle &&
        resourceList.length > 0
      );
    },
  },
  watch: {
    "dialog.resourceList": {
      handler(val) {
        if (this.ifShowProgress) {
          val = getArray(val);
          this.progressData.percentage = getPercentageFromResourceList({
            resourceList: val,
            vm: this,
          });

          if (this.progressData.percentage >= 100) {
            setTimeout(() => {
              this.$message({
                message: "执行完成",
                type: "success",
              });

              this.completed = true;

              this.$emit("exec-completed");
            }, 1000);
          }
        }
      },
      immediate: true,
    },
  },
  created() {},
  methods: {
    close() {
      this.$emit("close");
    },
    handleSelectionChange(selection) {
      this.selection = selection;
    },
    exec() {
      if (this.selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再执行",
          type: "warning",
        });
        return;
      }

      const { id } = this.dialog.row;
      const data = this.selection.map((item) => {
        const { ip, resourceId, ssh, snmp, telnet, tftp } = item;
        return { ip, resourceId, ssh, snmp, telnet, tftp };
      });
      this.btnLoading = true;

      configBackupRuleService
        .execRule({ id, data })
        .then((res) => {
          if (res.status === 200) {
            this.progressData = getProgressData();
            this.progressData.loading = true;
            this.$message({
              message: "开始执行",
              type: "success",
            });
            this.$emit("exec-rule-success");
            this.$emit("refresh");
          } else {
            this.$errorTip("执行失败");
          }
        })
        .finally(() => {
          this.btnLoading = false;
        });
    },
    pause() {
      const { id } = this.dialog.row;
      this.btnLoading = true;

      configBackupRuleService
        .stopRule({ id })
        .then((res) => {
          if (res.status === 200) {
            this.progressData = getProgressData();
            this.$message({
              message: "终止成功",
              type: "success",
            });
            this.$emit("stop-rule-success");
            this.$emit("refresh");
          } else {
            this.$errorTip("终止失败");
          }
        })
        .finally(() => {
          this.btnLoading = false;
        });
    },
    fetchResult() {
      this.$emit("fetch-result");
    },
  },
};
