import ImgSetting from "@/app/components/imgSetting/index.vue";
import { updateIcon } from "./utils/request";

export default {
  name: "BatchUpdateIconDialog",
  components: { ImgSetting },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "编辑图标",
    },
    acceptList: {
      type: Array,
      default: () => [".svg", ".png"],
    },
    iconCategory: {
      type: String,
      default: "meta.ipDevice",
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      loading: false,
      cfmBtnLoading: false,
      form: { icon: "" },
      rules: {},
    };
  },
  computed: {
    noImageIconClass() {
      return this.$$theme === "dark" ? "close-white" : "close";
    },
    computedTitle() {
      const textList = [];
      textList.push(this.title);

      if (this.list.length === 1) {
        const item = this.list[0];
        const subTextList = [];

        if (item.ip) {
          subTextList.push(item.ip);
        }

        const subText = subTextList.join("-");

        if (subText) {
          textList.push(`（${subText}）`);
        }
      }

      return textList.join("");
    },
  },
  watch: {
    list: {
      handler() {
        this.init();
      },
    },
  },
  created() {
    this.init();
  },
  methods: {
    async init() {
      if (this.list.length === 1) {
        const resource = this.list[0];

        this.loading = true;

        const { success, data, message } =
          await this.$getResourceInfo({ id: resource.id });

        this.loading = false;

        if (success) {
          this.form.icon = data.icon;
        } else {
          this.$errorTip(message);
        }
      }
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    getConfirmData() {
      const data = this.list.map((item) => {
        const { id } = item;

        return {
          id,
          column: "icon",
          value: this.form.icon,
        };
      });

      return data;
    },
    async confirm() {
      const valid = await this.validate();
      if (!valid) return;

      const data = this.getConfirmData();

      this.cfmBtnLoading = true;
      const { success, message } = await updateIcon(data);
      this.cfmBtnLoading = false;

      if (success) {
        this.$success("保存成功");
        this.close();
      } else {
        this.$errorTip(message);
      }
    },
    close() {
      this.$emit("close");
    },
  },
};
