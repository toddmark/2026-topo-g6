import utils from "@/utils/utils";
import SubnetSelect from "../subnet-select/index.vue";
import { validateIpString } from "./utils/index";
import { getIpOptions, SINGLE, BATCH } from "./utils/config";
const { isEndIPGreaterThanStartIP } = utils;

export default {
  name: "ipRangeDropdown",
  components: {
    SubnetSelect,
  },
  props: {
    icon: {
      type: String,
      default: "add",
    },
    iconWrapperClass: {
      type: String,
      default: "append-icon",
    },
    mode: {
      type: String,
    },
    begin: {
      type: String,
    },
    end: {
      type: String,
    },
    modes: {
      type: [String, Array],
      default() {
        return ["ip", "subnet", "range"];
      },
    },
    defaultMode: {
      type: String,
      default: "range",
    },
  },
  data() {
    const ipOptions = getIpOptions();

    return {
      // tabs是否展示过
      ifHasBeenShown: false,
      subnetOptions: [
        { value: "24", label: "C类" },
        { value: "16", label: "B类" },
        { value: "8", label: "A类" },
      ],
      tabOptions: [],
      ipOptions,
      SINGLE,
      BATCH,
      // ip模式下，当前是单个IP还是批量IP
      ipMode: ipOptions[0].value,
      // 批量IP输入框的值
      ipString: "",
      // 批量IP输入框是否获得焦点
      ipStringIptFocus: false,
    };
  },
  computed: {
    _mode: {
      get() {
        return this.mode;
      },
      set(val) {
        if (val == "subnet") {
          this._end = "24";
        } else if (val == "range") {
          this._end = this._begin;
        } else {
          this._end = "";
        }
        this.$emit("update:mode", val);
      },
    },
    _begin: {
      get() {
        return this.begin;
      },
      set(val) {
        if (this._mode == "range") {
          this._end = val;
        }

        this.$emit("update:begin", val);
      },
    },
    _end: {
      get() {
        return this.end;
      },
      set(val) {
        this.$emit("update:end", val);
      },
    },
    networkAddress: {
      get() {
        const { _mode, _begin, _end } = this;
        if (_mode === "subnet" && _begin && _end) {
          return _begin + "/" + _end;
        } else {
          return "";
        }
      },
      set(val) {
        console.log(val);
        const networkAddress = val;
        const [begin, end] = networkAddress.split("/");
        this._begin = begin;
        // 如果end为空，使用上一次的end，防止end被清空
        this._end = end || this._end;
      },
    },
  },
  created() {
    this.initTabOptions();
  },
  methods: {
    initTabOptions() {
      const ops = {
        ip: { value: "ip", label: "IP" },
        subnet: { value: "subnet", label: "子网" },
        range: { value: "range", label: "网段" },
      };
      let modes = this.modes;

      if (!Array.isArray(modes)) {
        modes = modes.split(",");
      }

      let options = [];
      for (let mode of modes) {
        options.push(ops[mode]);
      }

      this.tabOptions = options;
    },
    handleDDVisibleChange(val) {
      this.ifHasBeenShown = true;
      // 显示时监听按下enter，隐藏时移除
      if (val) {
        this._handleEnterKeyDown = this.handleEnterKeyDown.bind(this);
        document.addEventListener("keydown", this._handleEnterKeyDown);
      } else {
        document.removeEventListener("keydown", this._handleEnterKeyDown);
        this._handleEnterKeyDown = null;
      }
    },
    handleEnterKeyDown(e) {
      const key = e.keyCode;

      // keycode of enter key
      if (key === 13) {
        this.keyDownConfirm();
      }
    },
    // 批量IP输入框失去焦点
    handleIpStringBlur() {
      this.ipStringIptFocus = false;
    },
    // 批量IP输入框获得焦点
    handleIpStringFocus() {
      this.ipStringIptFocus = true;
    },
    // 批量IP输入框按下enter键
    handleIpTextAreaKeyDown(e) {
      // 强制让当前输入框重新获取焦点
      this.$nextTick(() => {
        e.target.focus();
      });
    },
    // 确认批量添加
    confirmBatchAdd() {
      const { ipString } = this;
      const { valid, ipv4Addresses } = validateIpString({ ipString });

      if (!valid) {
        this.$error("请填写正确的IP地址");
        return;
      }

      this.$emit("confirm", ipv4Addresses);
      this.closeAdd();
    },
    confirmCommonAdd() {
      if (!this.$refs.begin) {
        return;
      }

      if (!this.$refs.begin.validate()) {
        this.$error("请填写正确的IP地址");
        return;
      }
      let r = this._begin;
      if (this._mode == "range") {
        if (!this.$refs.end) {
          return;
        }
        if (!this.$refs.end.validate()) {
          this.$error("请填写正确的IP地址");
          return;
        }

        // 匹配最后一位是一个或多个0的IP地址的正则表达式
        const patternEndWith0 = /\b(?:\d{1,3}\.){3}(?:0+|0+)\b/g;
        const patternEndWith255 = /\b(?:\d{1,3}\.){3}255\b/g;

        if (patternEndWith0.test(this._begin)) {
          return this.$error("起始地址不能以0结尾");
        }

        if (patternEndWith255.test(this._end)) {
          return this.$error("结束地址不能以255结尾");
        }

        if (
          !isEndIPGreaterThanStartIP({ startIP: this._begin, endIP: this._end })
        ) {
          return this.$error("结束地址要大于起始地址");
        }

        r = r + "-" + this._end;
      } else if (this._mode == "subnet") {
        const end = this._end ? this._end : this.subnetOptions[0]?.value;
        r = r + "/" + end;
      }
      this.$emit("confirm", r);
      this.closeAdd();
    },
    // 按下enter键确认
    keyDownConfirm() {
      // 按下enter键时，如果当前是批量添加模式，且批量IP输入框获得焦点，不执行确认操作
      // 因为此时是单纯的想回车
      if (this.ipMode === BATCH && this.ipStringIptFocus) {
        return;
      }

      this.confirmAdd();
    },
    // 确认添加
    confirmAdd() {
      const isIpMode = this._mode === "ip";
      const isIpBatchMode = this.ipMode === BATCH;

      if (isIpMode && isIpBatchMode) {
        this.confirmBatchAdd();
      } else {
        this.confirmCommonAdd();
      }
    },
    closeAdd() {
      this.$refs.drop.hide();
      this._mode = this.defaultMode;
      this._begin = "";
      this._end = "";
      this.ipMode = this.ipOptions[0].value;
      this.ipString = "";
    },
    beginIpCursorAtEnd() {
      if (this._mode === "range") {
        this.$refs.end.focusFirstIpt();
      }
    },
    endIpCursorAtStart() {
      if (this._mode === "range") {
        this.$refs.begin.focusLastIpt();
      }
    },
    handleModeTabClick() {
      // 重新渲染dropdown-menu的位置
      this.$nextTick(() => {
        this.$refs.dropdownMenu.updatePopper();
      });
    },
  },
};
