import { queryCategoryTree, addNewDeviceToDB } from "./utils/request";
import { splitValue } from "./utils/index";

export default {
  name: "AddToLibDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    id: {
      type: Number,
    },
  },
  data() {
    return {
      cfmBtnLoading: false,
      form: {
        topoValue: [],
      },
      rules: {},
      tree: [],
    };
  },
  created() {
    this.queryCategoryTree();
  },
  methods: {
    close() {
      this.$emit("close");
    },
    async validate() {
      return new Promise((resolve) => this.$refs.form.validate(resolve));
    },
    async confirm() {
      const valid = await this.validate();

      if (!valid) return;

      const { id } = this;
      const { topoValue } = this.form;
      const topologyList = topoValue.reduce((topologyList, value) => {
        const [categoryId] = splitValue({ value });

        if (categoryId != null) {
          topologyList.push(Number(categoryId));
        }

        return topologyList;
      }, []);

      this.cfmBtnLoading = true;

      const { success, message } = await addNewDeviceToDB({
        id,
        topologyList,
      });

      this.cfmBtnLoading = false;

      if (success) {
        this.$message({
          message: "入库成功",
          type: "success",
        });

        this.close();
      } else {
        this.$errorTip(message);
      }
    },
    async queryCategoryTree() {
      const { tree } = await queryCategoryTree();

      this.tree = tree;
    },
  },
};
