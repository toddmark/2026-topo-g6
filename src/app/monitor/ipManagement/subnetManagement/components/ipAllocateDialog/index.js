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
        bizDepartment: "",
        bizUser: "",
      },
      rules: {},
      cfmBtnLoading: false,
    };
  },
  computed: {
    title() {
      let title = "IP分配";

      if (this.list.length === 1) {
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
    confirm() {
      this.$refs.form
        .validate()
        .then(async () => {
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
        })
        .catch((err) => {
          console.log(err);
        });
    },
  },
};
