import TopoTreeDialog from "@/app/components/topo/treeDialog/index.vue";
import { getArray } from "@/utils/index";
import { getTopoDialogCfg } from "./utils/config";
import { queryCategoryTree } from "./utils/request";
import TopologyChart from "@/app/home/dashboard/widget/topology/chart.vue";

export default {
  name: "TopoSelect",
  components: { TopoTreeDialog, TopologyChart },
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    source: {
      type: String,
      default: "",
    }
  },
  data() {
    return {
      items: [],
      treeData: [],
      id2Label: new Map(),
      topoDialogCfg: getTopoDialogCfg(),
      clickItem: null,
      dialogPreviewVisible: false,
    };
  },
  computed: {
    labels() {
      return this.items ? this.items.map((topo) => topo.label).join(",") : "";
    },
  },
  watch: {
    value: {
      handler(val) {
        const value = getArray(val);

        if (value.length > 0) {
          // 如果有不在id2Label中的项
          if (value.some((val) => !this.id2Label.has(val))) {
            this.queryCategoryTree();
          } else {
            this.setItems({ value, id2Label: this.id2Label });
          }
        } else {
          this.items = [];
        }
      },
      immediate: true,
    },
  },
  methods: {
    async queryCategoryTree() {
      const { success, treeData, id2Label, message } =
        await queryCategoryTree();

      if (success) {
        const value = getArray(this.value);
        this.treeData = treeData;
        this.id2Label = id2Label;

        this.setItems({ value, id2Label });
      } else {
        this.treeData = [];
        this.items = [];
        this.id2Label = new Map();
        this.$errorTip(message);
      }
    },
    setItems({ value, id2Label }) {
      // 会存在 123-true,123-false 这种情况
      // 123-true 表示拓扑图，123-false表示文件夹
      this.items = value.map((id) => ({ id, label: id2Label.get(`${id}-true`) }));
    },
    handleCloseItem(item) {
      const value = [...this.value];
      const index = value.findIndex((id) => id === item.id);
      value.splice(index, 1);

      this.$emit("change", value);
      this.dispatch("ElFormItem", "el.form.change", [value]);
    },
    openTopoTreeDialog() {
      this.topoDialogCfg.visible = true;
      this.topoDialogCfg.defaultCheckedKeys = [...this.value];
    },
    closeTopoTreeDialog() {
      this.topoDialogCfg = getTopoDialogCfg();
    },
    handleConfirm({ ids }) {
      this.$emit("change", ids);
      this.dispatch("ElFormItem", "el.form.change", [ids]);
      this.closeTopoTreeDialog();
    },
    handleItemClick(item) {
      this.clickItem = item
      this.dialogPreviewVisible = true
    }
  },
};
