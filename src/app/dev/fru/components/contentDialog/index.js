import ImgSetting from "@/app/components/imgSetting/index.vue";
import TestContentDialog from "../testContentDialog/index.vue";
import DictTable from "../dictTable/index.vue";
import {
  getRules,
  getDefaultForm,
  getTestContentDialogCfg,
  VALUE_TYPE_DICT,
} from "./utils/config";
import { save } from "./utils/request";

export default {
  name: "ContentDialog",
  components: {
    ImgSetting,
    TestContentDialog,
    DictTable,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "新增FRU解析",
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
      testContentDialogCfg: getTestContentDialogCfg(),
      loading: false,
      saving: false,
    };
  },
  methods: {
    close() {
      this.$emit("close", false);
    },
    validateValueExtraConfig() {
      return new Promise((resolve) => {
        let valid = true;

        if (this.formData.valueExtraConfig.length === 0) {
          this.$warn("字典列表不能为空");
          valid = false;
        }

        const isSomeNull = this.formData.valueExtraConfig.some((item) =>
          ["value", "label"].some(
            (key) => item[key] == null || item[key] === ""
          )
        );

        if (isSomeNull) {
          this.$warn("字典列表中，名称和值为必填项");
          valid = false;
        }

        resolve(valid);
      });
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate(async (valid) => {
          if (this.formData.valueType === VALUE_TYPE_DICT) {
            const valueExtraConfig = await this.validateValueExtraConfig();
            resolve(valid && valueExtraConfig);
          } else {
            resolve(valid);
          }
        })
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
    testPropertyExpression() {
      const { propertyExpression } = this.formData;

      this.openTestDialog({
        hideMap: {
          propertyContent: true,
          valueContent: true,
        },
        data: {
          regexToUseType: "fruAttributeKey",
          regex: propertyExpression,
        },
      });
    },
    testPropertyContent() {
      const { propertyExpression, propertyContent } = this.formData;

      this.openTestDialog({
        hideMap: {
          valueContent: true,
        },
        data: {
          regexToUseType: "fruAttributeKey",
          regex: propertyExpression,
          resultPrepared: propertyContent,
        },
      });
    },
    testValueContent() {
      const { propertyExpression, valueContent } = this.formData;

      this.openTestDialog({
        hideMap: {
          propertyContent: true,
        },
        data: {
          regexToUseType: "fruAttributeValue",
          regex: propertyExpression,
          resultPrepared: valueContent,
          valueType: this.formData.valueType,
        },
      });
    },
    openTestDialog(args = {}) {
      const { hideMap, data } = args;
      this.testContentDialogCfg.visible = true;
      this.testContentDialogCfg.data = data;
      this.testContentDialogCfg.hideMap = hideMap;
    },
    closeTestDialog() {
      this.testContentDialogCfg = getTestContentDialogCfg();
    },
    onValueTypeChange() {
      this.formData.valueContent = "";
      this.formData.valueExtraConfig = [];
    },
  },
};
