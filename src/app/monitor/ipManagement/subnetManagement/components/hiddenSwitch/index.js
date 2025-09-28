import {
  ALL,
  HIDDEN,
  SHOW_SUBNET_NAME,
  HIDE_SUBNET_NAME,
  PART_SWITCH,
  DISPLAY_NAME,
} from "./utils/constant";
import { getDisplayNameOpts } from "./utils/config";

export default {
  name: "HiddenSwitch",
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
      type: Boolean,
      default: HIDDEN,
    },
    isDisplayName: {
      type: Boolean,
      default: HIDE_SUBNET_NAME,
    },
  },
  watch: {
    value: {
      handler() {
        setTimeout(() => {
          this.refreshDisplayNameOpts();
        }, this.hideTimeout);
      },
    },
    isDisplayName: {
      handler() {
        setTimeout(() => {
          this.refreshDisplayNameOpts();
        }, this.hideTimeout);
      },
    },
  },
  data() {
    return {
      ALL,
      HIDDEN,
      SHOW_SUBNET_NAME,
      HIDE_SUBNET_NAME,
      // 下拉选项
      displayNameOpts: [],
      hideTimeout: 150,
    };
  },
  mounted() {
    this.refreshDisplayNameOpts();
  },
  methods: {
    // 刷新显示名称选项
    refreshDisplayNameOpts() {
      const { value, isDisplayName } = this;

      this.displayNameOpts = getDisplayNameOpts({
        value,
        isDisplayName,
      });
    },
    // 切换部分可见
    switchPartVisible(params) {
      const { value } = params;
      let newVal = null;

      if (value === this.ALL) {
        newVal = this.HIDDEN;
      } else {
        newVal = this.ALL;
      }

      this.$emit("change", newVal);
    },
    // 切换显示名称
    switchDisplayName(params) {
      const { value } = params;
      let newVal = null;

      if (value === this.SHOW_SUBNET_NAME) {
        newVal = this.HIDE_SUBNET_NAME;
      } else {
        newVal = this.SHOW_SUBNET_NAME;
      }

      this.$emit("update:isDisplayName", newVal);
    },
    // 下拉选项点击
    handleDisplayNameClick(item) {
      const { type } = item;

      if (type === PART_SWITCH) {
        this.switchPartVisible(item);
      } else if (type === DISPLAY_NAME) {
        this.switchDisplayName(item);
      }
    },
  },
};
