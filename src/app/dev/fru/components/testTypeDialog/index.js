import imgSetting from "@/app/components/imgSetting/index.vue";
import { getRules, getDefaultForm } from "./utils/config";
import { test } from "./utils/request";

export default {
  name: "TestTypeDialog",
  components: {
    imgSetting,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "测试",
    },
    data: {
      type: Object,
      default: () => getDefaultForm(),
    },
    hideMap: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      formData: JSON.parse(JSON.stringify(this.data)),
      rules: getRules(),
      loading: false,
      testing: false,
      result: null,
    };
  },
  computed: {
    noImageIconClass() {
      return this.$$theme === "dark" ? "close-white" : "close";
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
    async test() {
      const valid = await this.validate();
      if (!valid) return;

      const data = this.formData;

      this.testing = true;

      const { success, result, message } = await test({ data });

      this.testing = false;

      if (success) {
        this.$success("测试完成，请查看测试结果");
      } else {
        this.$error(message);
      }

      this.result = result;
    },
  },
};
