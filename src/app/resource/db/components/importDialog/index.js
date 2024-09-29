import { batchUpdate } from "./utils/request";
import { getArray } from "@/utils/index";

export default {
  name: "ImportDialog",
  props: {
    dialog: {
      type: Object,
      default: () => ({}),
    },
    resourceClass: {
      type: String,
      default: "Resource",
    },
  },
  data() {
    return { updating: false };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    async confirm() {
      const list = getArray(this.dialog.list);

      if (list.length === 0) {
        return this.$warn("请上传文件");
      }

      this.updating = true;
      try {
        const res = await batchUpdate({ data: list, metaClass: this.resourceClass });

        if (res.status === 200) {
          this.$success("导入成功");
          this.close();
        } else {
          this.$errorTip(res.message || "导入失败");
        }
      } catch (err) {
        console.error(err);
      }
      this.updating = false;
    },
  },
};
