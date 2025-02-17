import MonacoEditorDialog from "@/app/components/monaco/monacoEditorDialog/index.vue";
import ResourceDetailDialog from "@/app/components/resource/detailDialog/index.vue";
import { getByName } from "@/app/components/resource/imported/utils/request";
import SelectTopoDialog from "../SelectTopoDialog/index.vue";
import {
  getMessageTableConfig,
  getMonacoEditorConfig,
  getResourceListDialogCfg,
  getResourceDetailDialogCfg,
  getSelectTopoDialogCfg,
} from "./utils/config";

export default {
  name: "ImportedNewDeviceTable",
  inheritAttrs: false,
  components: {
    MonacoEditorDialog,
    ResourceDetailDialog,
    SelectTopoDialog,
  },
  data() {
    return {
      tableConfig: getMessageTableConfig({ vm: this }),
      monacoEditorConfig: getMonacoEditorConfig(),
      resourceListDialogCfg: getResourceListDialogCfg(),
      resourceDetailDialogCfg: getResourceDetailDialogCfg(),
      selectTopoDialogCfg: getSelectTopoDialogCfg(),
    };
  },
  computed: {
    isDevMode() {
      return sessionStorage.getItem("devMode") === "devManager";
    },
  },
  methods: {
    reloadData() {
      this.$refs.mainTable.reloadData();
    },
    setPageNum({ pageNum }) {
      this.tableConfig.pageNum = pageNum;
    },
    setTotal({ total }) {
      this.tableConfig.total = total;
    },
    getStatusColor(type) {
      if (type === 0) {
        return "green-column";
      } else if (type === 1) {
        return "red-column";
      } else if (type === 2) {
        return "skyblue-column";
      }
    },
    getStatusText(type) {
      if (type === 0) {
        return "成功";
      } else if (type === 1) {
        return "失败";
      } else if (type === 2) {
        return "资源已存在";
      }
    },
    openMonacoDialog({ row }) {
      const { label, ip } = row;
      let title = "";

      if (label) {
        title += `${label}`;
      }

      if (ip) {
        title += `(${ip})`;
      }

      this.monacoEditorConfig.title = title;
      this.monacoEditorConfig.text = JSON.stringify(row, null, 4);
      this.monacoEditorConfig.visible = true;
    },
    closeMonacoDialog() {
      this.monacoEditorConfig = getMonacoEditorConfig();
    },
    openResourceListDialog(row) {
      this.resourceListDialogCfg.visible = true;
      this.resourceListDialogCfg.list = row.subList;
    },
    closeResourceListDialog() {
      this.resourceListDialogCfg = getResourceListDialogCfg();
    },
    async openResourceDetailDialog(row) {
      if (this.resourceDetailDialogCfg.loading) return;

      const { name } = row;

      this.resourceDetailDialogCfg.loading = true;
      const { success, data, message } = await getByName({ name });
      this.resourceDetailDialogCfg.loading = false;

      if (!success || !data) {
        return this.$errorTip(success ? "资源已不存在" : message);
      }

      this.resourceDetailDialogCfg.visible = true;
      this.resourceDetailDialogCfg.meta = row.metaClass;
      this.resourceDetailDialogCfg.id = data.id;
    },
    closeResourceDetailDialog() {
      this.resourceDetailDialogCfg = getResourceDetailDialogCfg();
    },
    showReason(row) {
      return this.$showResults({
        title: "失败原因",
        msgs: [row.reason],
        options: { top: "20vh" },
      });
    },
    openSelectTopoDialog(params = {}) {
      const { selection } = params;
      this.selectTopoDialogCfg.visible = true;
      this.selectTopoDialogCfg.selection = selection;
    },
    closeSelectTopoDialog() {
      this.selectTopoDialogCfg = getSelectTopoDialogCfg();
    },
    async execAddQueue(params = {}) {
      const { topologyList = [], selection = [] } = params;

      this.$emit("setLoading", { value: true });

      const ids = selection.map(({ id }) => id);
      const addingResult =
        ids.length === 1
          ? await singleAddReq({
              id: selection[0].id,
              discoveryResultId: selection[0].discoveryResultId,
              topologyList,
            })
          : await batchAddReq({ ids, topologyList });

      if (addingResult.success) {
        this.$emit("setLoading", { value: false });
        this.$success("入库操作成功，请到入库日志中查看结果");
      } else {
        this.$errorTip(addingResult.message);
      }

      this.$emit("setLoading", { value: false });
    },
    // 设备入库
    addDevice(params = {}) {
      this.closeSelectTopoDialog();
      const { topologyList, selection } = params;
      this.execAddQueue({ topologyList, selection });
    },
    // 链路入库
    async addLink(args = {}) {
      const { action } = await this.$commonHiteConfirm({
        text: "是否需要将链路入库?",
      });

      if (action !== "confirm") return;

      const { selection = [] } = args;
      this.execAddQueue({ selection });
    },
    async add(args = {}) {
      const { selection = [] } = args;

      if (selection.length === 0) {
        return this.$warn("请选择设备");
      }

      // 选择的全都是链路
      const ifAllLink = selection.every((row) =>
        this.__isMeta(row.metaClass, "Link")
      );

      if (ifAllLink) {
        this.addLink({ selection });
        return;
      }

      // 如果选择了link，提示link不能和设备混合批量入库
      const ifIncludeLink = selection.some((row) =>
        this.__isMeta(row.metaClass, "Link")
      );

      if (ifIncludeLink) {
        return this.$warn("链路与设备不能同时批量入库");
      }

      // 设备入库，ps：设备入库可以选择拓扑图
      this.openSelectTopoDialog({ selection });
    },
    singleAdd(row) {
      this.add({ selection: [row] });
    },
  },
};
