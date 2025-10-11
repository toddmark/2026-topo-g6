import ImgSetting from "@/app/components/imgSetting";
import { copyObject } from "@/utils/index";
import { getDefaultForm, getRules } from "./utils/config";
import { getPlatformInfo, savePlatformInfo } from "./utils/request";

export default {
  name: "SystemInfo",
  components: {
    ImgSetting,
  },
  data() {
    return {
      form: getDefaultForm(),
      formCopy: getDefaultForm(),
      rules: getRules(),
      editable: false,
      saving: false,
    };
  },
  computed: {
    placeholder() {
      return this.editable ? "请输入" : "";
    },
    disabled() {
      return !this.editable;
    },
  },
  created() {
    this.getPlatformInfo();
  },
  methods: {
    edit() {
      this.editable = true;
      this.$addToWatchMap({ props: ["form"] });
      this.formCopy = copyObject(this.form);
    },
    async handleBackClick() {
      if (this.unsaveObj[`form`]) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要返回吗?",
        });

        if (action === "cancel") return;
      }

      this.back();
    },
    back() {
      this.editable = false;
      this.$deleteUnwatchMap({ props: ["form"] });
      this.form = copyObject(this.formCopy);
    },
    async getPlatformInfo() {
      const { success, data } = await getPlatformInfo();

      if (success) {
        this.form = data;
      }
    },
    customValidate() {
      let valid = true;

      this.form.systemName = this.form.systemName.trim();

      const { systemName, systemTitle, systemLogo, systemFavicon } = this.form;
      const ifHasSystemInfo = systemName.length || systemLogo;
      const ifHasBrowserInfo = systemTitle.trim().length || systemFavicon;

      if (!ifHasSystemInfo) {
        this.$message.error("请填写系统名称或配置系统LOGO");
        valid = false;
      } else if (!ifHasBrowserInfo) {
        this.$message.error("请填写浏览器名称或配置浏览器LOGO");
        valid = false;
      }

      return valid;
    },
    validate() {
      return new Promise((resolve) => {
        this.$refs.form.validate((valid) => {
          valid = valid && this.customValidate();
          resolve(valid);
        });
      });
    },
    async save() {
      const valid = await this.validate();
      if (!valid) return;

      this.saving = true;
      const { success } = await savePlatformInfo(this.form);
      this.saving = false;

      if (success) {
        this.$success("更新成功");
        // 保存成功后，需要重新获取系统信息
        this.$store.dispatch("app/getSystemInfo");
        this.formCopy = copyObject(this.form);
        this.back();
      } else {
        this.$errorTip("更新失败：" + res.message);
      }
    },
  },
};
