import { getArray, getObject, getString } from "@/utils/index";
import { preorderTraversal } from "@/utils/tree";
import { allocate } from "./utils/request";

export default {
  name: "IpAllocateDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      form: {
        bizBusiness: "",
        bizDepartment: null,
        bizUser: "",
        bizLabel: "",
        bizType: "",
        bizLocation: "",
        bizComment: "",
      },
      rules: {},
      cfmBtnLoading: false,
    };
  },
  computed: {
    ifSingle() {
      return this.list.length === 1;
    },
    title() {
      let title = "IP分配";

      if (this.ifSingle) {
        const form = JSON.parse(JSON.stringify(getObject(this.list[0])));
        title += `（${form.ip}）`;
      }

      return title;
    },
  },
  watch: {
    list: {
      handler(val) {
        val = getArray(val);

        if (val.length === 1) {
          const form = JSON.parse(JSON.stringify(getObject(val[0])));
          const bizDepartment = getString(form.bizDepartment);

          preorderTraversal({
            root: this.$store.state.organization.organizationTree,
            cb: ({ node, parentList }) => {
              // excel中的部门名称可以是一个路径，如：总公司/部门1/部门1.1
              const pathname = [...parentList, node]
                .map((node) => node.name)
                .join("/");

              if ([pathname, node.name].includes(bizDepartment)) {
                form.bizDepartment = node.id;
                return true;
              }
            },
          });

          this.form = { ...this.form, ...form };
        }
      },
      immediate: true,
    },
  },
  methods: {
    close() {
      this.$emit("close");
    },
    customValidate() {
      let valid = true;
      const {
        bizBusiness,
        bizDepartment,
        bizUser,
        bizLabel,
        bizType,
        bizLocation,
        bizComment,
      } = this.form;
      const isAllEmpty = [
        bizBusiness,
        bizDepartment,
        bizUser,
        bizLabel,
        bizType,
        bizLocation,
        bizComment,
      ].every((item) => this.__isEmptyStrOrNull(item));

      if (isAllEmpty) {
        valid = false;
      }

      return valid;
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => {
          const customValid = this.customValidate();

          if (!customValid) {
            this.$warn("请至少选填一项");
          }

          resolve(valid && customValid);
        })
      );
    },
    async confirm() {
      const valid = await this.validate();

      if (!valid) return;

      // 如果是同时修改多个，需要判断是否全为空则提示确认是否批量修改
      if (!this.ifSingle) {
        const ifAllEmpty = Object.keys(this.form).every((key) => {
          const value = this.form[key];
          return value === null || value === "";
        });

        if (ifAllEmpty) {
          const result = await this.$hiteConfirm(
            "请确认是否批量修改为未分配？",
            "提示",
            {
              type: "warning",
            }
          );
          if (result !== "confirm") {
            return;
          }
        }
      }

      this.cfmBtnLoading = true;

      let list = JSON.parse(JSON.stringify(this.list));

      list = list.map((item) => {
        return { ...item, ...this.form };
      });

      const { result, res, message } = await allocate(list);

      if (result) {
        this.$success(`IP分配成功`);
        this.$emit("success");
        this.close();
      } else {
        this.$errorTip(`IP分配失败:${message}`);
      }

      this.cfmBtnLoading = false;
    },
  },
};
