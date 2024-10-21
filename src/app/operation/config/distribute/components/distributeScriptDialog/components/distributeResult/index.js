import configDistributeService from "@/api/operation/configDistributeService";
import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import RequestQueue from "@/utils/requestQueue";
import {
  getDistributeResultTableConfig,
  getCompareDialogConfig,
} from "../../utils/config";
import CompareDialog from "../../../compareDialog/index.vue";

export default {
  name: "DistributeResult",
  components: { MonacoEditor, CompareDialog },
  props: {
    data: {
      type: Object,
      default: () => ({
        resourceList: [],
      }),
    },
  },
  data() {
    return {
      tableConfig: getDistributeResultTableConfig({ vm: this }),
      backupStatusTrans: {
        success: "成功",
        fail: "失败",
        waiting: "等待中",
      },
      sendStatusTrans: {
        success: "完成",
        fail: "失败",
        waiting: "等待中",
      },
      requestQueueIns: new RequestQueue({ concurrency: 1 }),
      executing: false,
      compareDialogConfig: getCompareDialogConfig(),
    };
  },
  methods: {
    getStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getStateColor(state) {
      if (state === "success") {
        return "green-column";
      } else if (state === "fail") {
        return "red-column";
      } else {
        return "yellow-column";
      }
    },
    async save(list) {
      return configDistributeService
        .saveConfig(list)
        .then((res) => {
          if (res.status === 200) {
            this.$message.success("写保存成功");
          } else {
            this.$errorTip(`写保存失败:${message}`);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    },
    async singleSave(row) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认写保存吗?",
      });
      if (action === "cancel") return;

      const list = [row].map((item) => {
        const { ip, id: resourceId } = item;
        return { ip, resourceId };
      });
      this.save(list);
    },
    async batchSave() {
      const { action } = await this.$commonHiteConfirm({
        text: "确认写保存吗?",
      });
      if (action === "cancel") return;

      this.executing = true;

      await this.save(
        this.data.resourceList.map((item) => {
          const { ip, id: resourceId } = item;
          return { ip, resourceId };
        })
      );

      this.executing = false;
    },
    openCompareDialog(row) {
      this.compareDialogConfig.visible = true;
      this.compareDialogConfig.title = `${row.ip}脚本对比`;
      this.compareDialogConfig.data = row;
    },
    closeCompareDialog() {
      this.compareDialogConfig = getCompareDialogConfig({ vm: this });
    },
  },
};
