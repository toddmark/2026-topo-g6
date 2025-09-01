import utils from "@/utils/utils";
import SubnetSelect from "../subnet-select/index.vue";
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
    return {
      // tabs是否展示过
      ifHasBeenShown: false,
      subnetOptions: [
        { value: "24", label: "C类" },
        { value: "16", label: "B类" },
        { value: "8", label: "A类" },
      ],
      tabOptions: [],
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
        this.confirmAdd();
      }
    },
    confirmAdd() {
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
    closeAdd() {
      this.$refs.drop.hide();
      this._mode = this.defaultMode;
      this._begin = "";
      this._end = "";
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
