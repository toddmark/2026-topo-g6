import { batchUpdate } from "../../utils/request";

export default {
  name: "ImportInfoDialog",
  props: {
    dialog: {
      type: Object,
      default: () => ({}),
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
      this.updating = true;
      try {
        const res = await batchUpdate(this.dialog.list);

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
