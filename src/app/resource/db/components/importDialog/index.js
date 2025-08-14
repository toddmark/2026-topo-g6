import MessageBox from "@/components/packages/message-box/index.js";
import { batchUpdate } from "./utils/request";
import { getArray, getObject, getNumber } from "@/utils/index";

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

      const filteredList = list.filter((item) => !item._lineThrough);

      if (filteredList.length === 0) {
        return this.$warn("当前文件没有可以导入的数据");
      }

      this.updating = true;
      try {
        const res = await batchUpdate({
          data: filteredList,
          metaClass: this.resourceClass,
        });
        const data = getObject(res.data);
        const errorMsg = getObject(data.errorMsg);
        const total = getNumber(data.total);
        const success = getNumber(data.success);

        if (res.status === 200) {
          if (total === success) {
            this.$success("导入成功");
            this.close();
          } else {
            const errList = Object.keys(errorMsg).reduce((errList, key) => {
              const message = errorMsg[key];
              errList.push(`第${key}行导入失败，失败原因：${message}；`);

              return errList;
            }, []);
            this.$importResult(errList);
          }
        } else {
          this.$errorTip(res.message);
        }
      } catch (err) {
        console.error(err);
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
                "color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px;max-height: 300px;overflow: auto;flex: 1;",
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
        callback: () => {
          this.close();
        },
        width: "550px",
        top: "8vh",
      }).catch((res) => {
        console.info("msg cancel", res);
      });
    },
  },
};
