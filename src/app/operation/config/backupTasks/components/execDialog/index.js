import configBackupRuleService from "@/api/operation/configBackupRuleService";
import TaskResourceTable from "../taskResourceTable/index.vue";
import { getExecDialog } from "../../utils/config";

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
    };
  },
  computed: {
    ifIdle() {
      return this.dialog.row.status !== "1";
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
            this.$message({
              message: "执行成功",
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
  },
};
