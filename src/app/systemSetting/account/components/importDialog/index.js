import MessageBox from "@/components/packages/message-box/index.js";
import { importAccounts } from "./utils/request";
import { getArray } from "@/utils/index";

export default {
  name: "ImportDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "导入账户",
    },
    tableConfig: {
      type: Object,
      default: () => ({}),
    },
    list: {
      type: Array,
      default: () => [],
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
      const list = getArray(this.list);

      if (list.length === 0) {
        return this.$warn("表格中没有数据");
      }

      const filteredList = list.filter((item) => {
        return !item.lineThrough;
      });

      if (filteredList.length === 0) {
        return this.$warn("表格中没有可新增的数据数据");
      }

      this.updating = true;

      const { success, message, successCount, failedCount } =
        await importAccounts({ list });

      if (success) {
        this.$batchInfo({
          data: { success: successCount, fail: failedCount },
          type: "导入",
        });
        this.close();
      } else {
        this.$errorTip("导入失败：" + message);
      }

      this.updating = false;
    },
    $importResult(msgs) {
      const h = this.$createElement;
      MessageBox({
        title: "导入结果",
        message: h("p", { class: "message-section" }, [
          h("i", {
            class: "iconfont",
            style: "color: #147BF4; font-size: 24px;",
            domProps: { innerHTML: "&#xe696;" },
          }),
          h(
            "div",
            {
              style:
                "color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px;",
            },
            msgs.map((msg) => {
              return h("div", {}, msg);
            })
          ),
        ]),
        dangerouslyUseHTMLString: true,
        customClass: "hite-error-box",
        dialogClass: "import-result-dialog_visitKey",
        showCancelButton: false,
        confirmButtonText: "确定",
        width: "550px",
        top: "8vh",
      }).catch((res) => {
        console.info("msg cancel", res);
      });
    },
  },
};
