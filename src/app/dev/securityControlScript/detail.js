import { debounce } from "lodash";
import editor from "vue2-ace-editor";
import ruleSvc from "@/api/dev/securityControlRuleService";
import scriptSvc from "@/api/dev/securityControlScriptService";
import { getObject, getArray } from "@/utils/index";

export default {
  name: "SecurityControlScriptDetail",
  components: {
    editor,
  },
  data() {
    return {
      form: {
        id: null,
        operate: "",
        configId: null,
        configName: "",
      },
      rules: {
        operate: [{ required: true, message: "不能为空", trigger: "change" }],
        configId: [{ required: true, message: "不能为空", trigger: "change" }],
        script: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      ruleOptions: [],
    };
  },
  computed: {
    ifAddMode() {
      // 是否是新增模式
      return this.$route.name?.includes("Add");
    },
    ifEditMode() {
      // 是否是编辑模式
      return this.$route.name?.includes("Edit");
    },
    ifDetailMode() {
      // 是否是详情只读模式
      return this.$route.name?.includes("Detail");
    },
  },
  watch: {
    "form.operate": {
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

    this.queryRuleOptions().then(() => {
      if (this.ifDetailMode || this.ifEditMode) {
        this.getInfo().then(() => {
          if (this.ifEditMode) {
            this.$watchPropsChange(["form"]);
          }
        });
      }
    });
  },
  methods: {
    editorInit: function () {
      require("brace/ext/language_tools");
      require("brace/theme/chrome");
      require("brace/mode/javascript");
      require("brace/snippets/javascript");
      require("brace/mode/html");
      require("brace/snippets/html");
    },
    goback() {
      this.$backPage({ to: { name: "securityControlScript" }, close: true });
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const { ifAddMode } = this;
          // 新增、编辑使用不同方法
          const request = ifAddMode ? scriptSvc.create : scriptSvc.update;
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
                    name: "securityControlScriptEdit",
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
          name: "securityControlScriptAdd",
        },
        true
      );
    },
    goEdit() {
      this.$toPage(
        {
          name: "securityControlScriptEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    getInfo() {
      const { id } = this.form;
      return scriptSvc.detail({ id }).then((res) => {
        if (res.status === 200) {
          this.form = getObject(res.data);
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    queryRuleOptions() {
      const config = { filters: [], pageNum: 1, pageSize: 10000 };

      return ruleSvc
        .page(config)
        .then((res) => {
          if (res.status == 200) {
            const rows = getArray(res.data?.rows);
            this.ruleOptions = rows.map((row) => {
              return {
                label: row.name,
                value: row.id,
                row,
              };
            });
          } else {
            this.$errorTip(res.message);
          }
        })
        .catch((err) => {
          console.error(err);
        });
    },
    configChange(val) {
      const rule = this.ruleOptions.find((rule) => rule.value === val);

      if (!rule) return;

      const { row } = rule;

      this.form.configId = row.id;
      this.form.configName = row.name;
    },
  },
};
