import { getArray, copyObject } from "@/utils/index";
import { getTableConfig } from "./utils/config";
import { save } from "./utils/request";

export default {
  name: "AddToWhiteListDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "加入白名单",
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      cfmBtnLoading: false,
    };
  },
  created() {
    this.initPage();
  },
  methods: {
    initPage() {
      const list = getArray(this.list);
      const page = copyObject(list);
      this.page = page;
    },
    close() {
      this.$emit("close");
    },
    async confirm() {
      this.cfmBtnLoading = true;

      const { success, message } = await save({ list: this.page });

      this.cfmBtnLoading = false;

      if (success) {
        this.$success("绑定成功");

        this.close();
      } else {
        this.$errorTip(message);
      }
    },
  },
};
