import {
  getTableConfig,
  getCopyDialogConfig,
  getInstanceDialogConfig,
} from "./utils/config";
import { queryList, del } from "./utils/request";
import CopyDialog from "./components/copyDialog/index.vue";
import InstanceDialog from "./components/instanceDialog/index.vue";

export default {
  name: "Sfp",
  components: { CopyDialog, InstanceDialog },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      copyDialogConfig: getCopyDialogConfig(),
      instanceDialogConfig: getInstanceDialogConfig(),
      page: [],
    };
  },
  methods: {
    async loadPage(config) {
      const { success, message, list, total } = await queryList(config);

      if (success) {
        this.page = list;
        this.tableConfig.total = total;
      } else {
        this.$errorTip(message);
      }
    },
    refresh() {
      this.$refs.table.reloadData();
    },
    toAddPage() {
      this.$toPage({
        name: "sfpAdd",
      });
    },
    toEditPage({ id }) {
      this.$toPage({
        name: "sfpEdit",
        params: {
          id,
        },
      });
    },
    async del(ids) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      const { success, data, message } = await del({ ids });

      if (success) {
        this.$deleteInfo(data);
        this.refresh();
      } else {
        this.$errorTip(message);
      }
    },
    singleDel(row) {
      this.del([row.id]);
    },
    batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.del(selection.map((item) => item.id));
    },
    openInstanceDialog(row) {
      this.instanceDialogConfig.visible = true;
      this.instanceDialogConfig.form = JSON.parse(JSON.stringify(row));
      this.instanceDialogConfig.title = `设备清单（型号：${row.model}）`;
    },
    closeInstanceDialog() {
      this.instanceDialogConfig = getInstanceDialogConfig();
    },
    openCopyDialog(row) {
      const form = JSON.parse(JSON.stringify(row));
      this.copyDialogConfig.visible = true;
      this.copyDialogConfig.title = `复制光模块（型号：${row.model}）`;
      this.copyDialogConfig.form = {
        ...form,
        id: null,
        manufacturer: "",
        model: "",
      };
    },
    closeCopyDialog() {
      this.copyDialogConfig = getCopyDialogConfig();
    },
  },
};
