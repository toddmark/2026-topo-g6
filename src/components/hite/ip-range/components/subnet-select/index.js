import { querySubnets } from "./utils/request";
import { trimUpperCase } from "./utils/index";

export default {
  name: "SubnetSelect",
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {},
  },
  data() {
    return {
      subnetOptions: [],
      panelVisible: false,
      keywords: "",
    };
  },
  computed: {
    networkAddress: {
      get() {
        return this.value;
      },
      set(val) {
        const target = this.subnetOptions.find(
          (item) => item.networkAddress === val
        );
        this.$emit("change", val, target);
      },
    },
    finalOptions() {
      const keywords = trimUpperCase(this.keywords);
      let filteredOptions =
        keywords.length > 0
          ? this.subnetOptions.filter((item) =>
              trimUpperCase(item.networkAddress).includes(keywords)
            )
          : this.subnetOptions;

      // 空态数据
      if (filteredOptions.length === 0) {
        filteredOptions = [{ label: "无数据", value: "empty", disabled: true }];
      }

      return filteredOptions;
    },
  },
  created() {
    this.querySubnets();
  },
  methods: {
    async querySubnets() {
      const { success, list, message } = await querySubnets();

      if (success) {
        this.subnetOptions = list;
      } else {
        this.$errorTip(message);
      }
    },
    openSelectPanel() {
      this.$refs.subnetSelect.$refs.selectEnum.toggleMenu();
      this.panelVisible = true;
    },
    closeSelectPanel() {
      this.$refs.subnetSelect.$refs.selectEnum.blur();
      this.$refs.subnetSelect.$refs.selectEnum.visible = false;
      this.panelVisible = false;
    },
    toggleSelectPanel() {
      if (this.panelVisible) {
        this.closeSelectPanel();
      } else {
        this.openSelectPanel();
      }
    },
    handleBlur() {
      // 延时关闭，防止点击 btn 时触发blur事件
      setTimeout(() => {
        this.panelVisible = false;
      }, 100);
    },
    handleChange() {
      this.panelVisible = false;
    },
  },
};
