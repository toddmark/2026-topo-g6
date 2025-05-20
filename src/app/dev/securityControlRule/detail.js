import { debounce } from "lodash";
import ruleSvc from "@/api/dev/securityControlRuleService";
import MetaResource from "@/app/components/meta/resource/index.vue";
import { getObject } from "@/utils/index";

import { getDetailForm, getDetailFormRules } from "./utils/config";

export default {
  name: "SecurityControlRuleDetail",
  components: { MetaResource },
  data() {
    return {
      form: getDetailForm(),
      rules: getDetailFormRules(),
    };
  },
  computed: {
    routeName() {
      return this.$route.name || "";
    },
    ifAddMode() {
      // 是否是新增模式
      return this.routeName.includes("Add");
    },
    ifEditMode() {
      // 是否是编辑模式
      return this.routeName.includes("Edit");
    },
    ifDetailMode() {
      // 是否是详情只读模式
      return this.routeName.includes("Detail");
    },
  },
  watch: {
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.form.id = this.$route.params.id;

    if (this.ifDetailMode || this.ifEditMode) {
      this.getInfo().then(() => {
        if (this.ifEditMode) {
          this.$watchPropsChange(["form"]);
        }
      });
    }
  },
  methods: {
    goback() {
      this.$backPage({ to: { name: "securityControlRule" }, close: true });
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const { ifAddMode } = this;
          // 新增、编辑使用不同方法
          const request = ifAddMode ? ruleSvc.create : ruleSvc.update;
          const form = this.form;

          request(form).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: "success",
              });
              // 新增成功后，跳转至编辑页
              if (ifAddMode) {
                this.$toPage(
                  {
                    name: "securityControlRuleEdit",
                    params: {
                      id: res.data.id,
                    },
                  },
                  true
                );
              } else {
                // 编辑成功后重新请求当前页数据
                this.getInfo().then(() => {
                  this.unsave = false;
                });
              }
            } else {
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },
    goAdd() {
      this.$toPage(
        {
          name: "securityControlRuleAdd",
        },
        true
      );
    },
    goEdit() {
      this.$toPage(
        {
          name: "securityControlRuleEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    getInfo() {
      const { id } = this.form;
      return ruleSvc.detail({ id }).then((res) => {
        if (res.status === 200) {
          this.form = getObject(res.data);
        } else {
          this.$errorTip(res.message);
        }
      });
    },
  },
};
