import configBackupRecordService from "@/api/operation/configBackupRecordService";
import { queryBackupConfigList } from "./utils/request";

export default {
  name: "BackupDialog",
  props: {
    dialog: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      tableConfig: {
        selectMode: "single",
        showIndex: true,
        propHeight: "100%",
        columns: [{ name: "label", label: "配置名称" }],
      },
      data: [],
    };
  },
  created() {
    this.init();
  },
  methods: {
    async init() {
      const { backupConfigList } = await queryBackupConfigList({
        id: this.dialog.data.id,
        vm: this,
      });
      this.data = backupConfigList.map((item) => {
        if (item.baseline) {
          item.label += `（基线文件）`;
        }

        return item;
      });
    },
    close() {
      this.$emit("close");
    },
    confirm() {
      const selection = this.$refs.table.getSelection();
      this.$emit("confirm", selection);
    },
  },
};
