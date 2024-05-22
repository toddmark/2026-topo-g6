import { debounce } from "lodash";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import imgSetting from "@/app/components/imgSetting";
import { getDefaultForm, getRules } from "./utils/constant";
import { queryCategoryList, queryDetail, editRule } from "./utils/request";

export default {
  name: "Detail",
  components: { resourcePicker, imgSetting },
  data() {
    const defaultForm = getDefaultForm({ vueIns: this });
    defaultForm.id = this.$route.params.id;

    return {
      form: defaultForm,
      rules: getRules({ vueIns: this }),
    };
  },
  computed: {
    ifAddMode() {
      return this.$route.name.includes("Add"); // 是否是新增模式
    },
    ifEditMode() {
      return this.$route.name.includes("Edit"); // 是否是编辑模式
    },
    ifDetailMode() {
      return this.$route.name.includes("Detail"); // 是否是详情只读模式
    },
  },
  watch: {
    "form.label": {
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
    this.initCategory();

    if (this.ifEditMode || this.ifDetailMode) {
      this.queryDetail(this.form.id).then(() => {
        this.$nextTick(() => {
          this.ifEditMode && this.$watchPropsChange(["form"]);
        });
      });
    }
  },
  methods: {
    async initCategory() {
      const { categoryList } = await queryCategoryList();
      this.form.categoryList = categoryList;
    },
    async queryDetail(id) {
      const { status, message, form } = await queryDetail(id);

      if (status === 200) {
        this.form = {
          ...this.form,
          ...form,
        };
      } else {
        this.$errorTip(message);
      }
    },
    async goback() {
      if (this.unsave) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要返回吗?",
        });

        if (action !== "confirm") return;
      }

      this.$backPage({
        to: {
          name: "videoRules",
        },
        close: true,
      });
    },
    goEdit() {
      this.$toPage(
        {
          name: "videoRuleEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    save() {
      this.$refs.form.validate(async (valid, unPassFields) => {
        if (valid) {
          const { status, message } = await editRule(this.form);

          if (status === 200) {
            this.$message({
              message: "保存成功",
              type: "success",
            });
            this.queryDetail(this.form.id).then(() => {
              this.$nextTick(() => {
                this.unsave = false;
              });
            });
          } else {
            this.$errorTip(message);
          }
        }
      });
    },
    // 跳转到添加页
    goAdd() {
      this.$toPage({
        name: "videoRuleAdd",
      });
    },
  },
};
