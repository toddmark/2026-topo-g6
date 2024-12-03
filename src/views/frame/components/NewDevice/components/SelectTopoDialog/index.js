import { queryCategoryTree } from "./utils/request";
import { splitValue } from "./utils/index";
import { tips } from "./utils/config";

export default {
  name: "SelectTopoDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    selection: {
      type: Array,
      default: () => [],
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
      tips,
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

      const { topoValue } = this.form;
      const topologyList = topoValue.reduce((topologyList, value) => {
        const [categoryId] = splitValue({ value });

        if (categoryId != null) {
          topologyList.push(Number(categoryId));
        }

        return topologyList;
      }, []);

      const { selection } = this;
      this.$emit("confirm", { topologyList, selection });
    },
    async queryCategoryTree() {
      const { tree } = await queryCategoryTree();

      this.tree = tree;
    },
  },
};
