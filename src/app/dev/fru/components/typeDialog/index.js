import ImgSetting from "@/app/components/imgSetting/index.vue";
import TestTypeDialog from "../testTypeDialog/index.vue";
import { getRules, getDefaultForm, getTestTypeDialogCfg } from "./utils/config";
import { save } from "./utils/request";

export default {
  name: "TypeDialog",
  components: {
    ImgSetting,
    TestTypeDialog,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "新增FRU类型解析",
    },
    data: {
      type: Object,
      default: () => getDefaultForm(),
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      formData: JSON.parse(JSON.stringify(this.data)),
      rules: getRules({ disabled: this.disabled }),
      testTypeDialogCfg: getTestTypeDialogCfg(),
      loading: false,
      saving: false,
      imgCategory: "",
    };
  },
  computed: {
    noImageIconClass() {
      return this.$$theme === "dark" ? "close-white" : "close";
    },
  },
  watch: {
    "formData.fruType": {
      handler() {
        this.imgCategory = this.__translateByEnum(
          "fru_category_enum",
          this.formData.fruType
        );
      },
      immediate: true,
    },
  },
  methods: {
    close() {
      this.$emit("close", false);
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    async save() {
      const valid = await this.validate();
      if (!valid) return;

      const data = this.formData;

      this.saving = true;

      const { success, res, message } = await save({ data });

      this.saving = false;

      if (success) {
        this.$message({
          message: "保存成功",
          type: "success",
        });

        this.$emit("success", { data: res.data });
      } else {
        this.$errorTip(message);
      }
    },
    testTypeExpression() {
      const { typeExpression } = this.formData;

      this.openTestDialog({
        hideMap: {
          resultPrepared: true,
        },
        data: {
          regexToUseType: "fruType",
          regex: typeExpression,
        },
      });
    },
    testTypeContent() {
      const { typeExpression, typeContent } = this.formData;

      this.openTestDialog({
        data: {
          regexToUseType: "fruType",
          regex: typeExpression,
          resultPrepared: typeContent,
        },
      });
    },
    openTestDialog(args = {}) {
      const { hideMap, data } = args;
      this.testTypeDialogCfg.visible = true;
      this.testTypeDialogCfg.data = data;
      this.testTypeDialogCfg.hideMap = hideMap;
    },
    closeTestDialog() {
      this.testTypeDialogCfg = getTestTypeDialogCfg();
    },
    onFruTypeChange() {
      this.formData.fruFileCode = "";
    },
  },
};
