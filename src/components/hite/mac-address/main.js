import { KEY_CODE, IPTHRESHOLD } from "./utils/config";
import {
  macValidator,
  extractIPAddresses,
  getCursorPosition,
  isError,
  splitMacAddress,
} from "./utils/index";

export default {
  name: "HiteMacAddress",
  model: {
    prop: "value",
    event: "change",
  },
  inject: {
    elForm: {
      default: "",
    },
  },
  props: {
    value: {
      type: String,
    },
    readonlys: {
      type: Array,
      default: () => [false, false, false, false, false, false],
    },
    min: {
      type: Array,
      default: () => [
        IPTHRESHOLD.Min,
        IPTHRESHOLD.Min,
        IPTHRESHOLD.Min,
        IPTHRESHOLD.Min,
        IPTHRESHOLD.Min,
        IPTHRESHOLD.Min,
      ],
    },
    max: {
      type: Array,
      default: () => [
        IPTHRESHOLD.Max,
        IPTHRESHOLD.Max,
        IPTHRESHOLD.Max,
        IPTHRESHOLD.Max,
        IPTHRESHOLD.Max,
        IPTHRESHOLD.Max,
      ],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    dotSign: {
      type: String,
      default: ":",
    },
    isDispatchChange: {
      type: Boolean,
      default: true,
    },
    isDispatchBlur: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    const formDisabled = (this.elForm || {}).disabled;
    return {
      active: false,
      isSelected: false,
      filterKeyCodes: [
        KEY_CODE.AtMark,
        KEY_CODE.Backspace,
        KEY_CODE.ArrowLeft,
        KEY_CODE.ArrowRight,
        KEY_CODE.Tab,
        KEY_CODE.Delete,
      ],
      formDisabled,
      disabledState: this.disabled || formDisabled,
      address: [],
      isDel: false,
      crtIptIdx: 0,
    };
  },
  computed: {
    readonly() {
      return this.readonlys.every((item) => item === true);
    },
    focusingFirstIpt() {
      return 0 === this.crtIptIdx;
    },
    focusingLastIpt() {
      return this.address.length - 1 === this.crtIptIdx;
    },
  },
  watch: {
    value: {
      handler(value) {
        // 如果不是删除
        if (!this.isDel) {
          // 设置内部val
          this.setValue(value);
          // 触发校验
          this.dispatchChange({ value });
        }
      },
      immediate: true,
    },
  },
  methods: {
    getValue() {
      const valueArr = [];
      let result = "";

      this.address.forEach((item) => {
        if (item.value) {
          item.value = item.value.replace(/[^0-9A-Fa-f]/g, "");
        }

        item.value && valueArr.push(item.value);
      });

      result =
        this.address.filter((item) => item.value && item.value.length === 2)
          .length === 6
          ? valueArr.join(":")
          : "";

      return result;
    },
    setValue(value) {
      if (value) {
        if (this.validate({ value })) {
          // 同步value至address
          this.address = splitMacAddress({ mac: value }).map((item) => ({
            value: item,
          }));

          // 小于六个，用"00"补齐
          if (this.address.length < 6) {
            let insertIndex = 0;
            this.address.forEach((item, index) => {
              if (item.value === "") {
                item.value = "00";
                insertIndex = index;
              }
            });
            for (let i = 0; i <= 6 - this.address.length; i++) {
              this.address.splice(insertIndex, 0, { value: "00" });
            }
          }
        }
      } else {
        // value 没有值
        const createValue = () => ({ value: "" });
        this.address = new Array(6).fill("").map(createValue);
      }
    },
    activeEvent({ event, index, type }) {
      // 当前触发事件的input
      const target =
        event && event.target
          ? event.target
          : this.$el.querySelectorAll("input")[index || 0];

      // focus 设置active状态
      type === "focus" && (this.active = true);

      // 不存在event
      if (!event) {
        if (target && !this.isSelected) {
          this.isSelected = true;
          target[type]();

          setTimeout(() => {
            this.isSelected = false;
          }, 10);

          this.$emit(type, target.value, index);
        }
      } else {
        // 存在event
        !this.isSelected && this.$emit(type, target.value, index);
      }
    },
    select({ index, event }) {
      this.activeEvent({ event, index, type: "select" });
    },
    focus({ event, index }) {
      this.crtIptIdx = index;
      this.activeEvent({ event, index, type: "focus" });
    },
    focusNext({ event, index }) {
      if (this.focusingLastIpt) {
        this.ipCursorAtEnd();
      } else {
        this.focus({ event, index });
      }
    },
    focusLast({ event, index }) {
      if (this.focusingFirstIpt) {
        this.ipCursorAtStart();
      } else {
        this.focus({ event, index });
      }
    },
    ipCursorAtStart() {
      this.$emit("ip-cursor-at-start");
    },
    ipCursorAtEnd() {
      this.$emit("ip-cursor-at-end");
    },
    // 外部使用
    focusFirstIpt() {
      this.focus({ index: 0 });
    },
    // 外部使用
    focusCrtIpt() {
      this.focus({ index: this.crtIptIdx });
    },
    // 外部使用
    focusLastIpt() {
      this.focus({ index: this.address.length - 1 });
    },
    inputEvent({ item, index, event }) {
      let val = item.value.trim();
      val = val ? parseInt(val) : val;
      let value = "";

      // 第一项
      if (!index && this.validate({ value })) {
        this.setValue(val);
      } else if (val.length > 2) {
        item.value = item.value.slice(0, 2);
      }

      value = this.getValue();

      this.$emit("change", value, index);
      this.$emit("input", value, index);
      this.dispatchChange({ value });
    },
    change() {
      const value = this.getValue();
      this.$emit("change", value);
    },
    blur({ item, index }) {
      const { type } = this;
      this.active = false;
      this.isDel = false;

      item.value = item.value.replace(/[^0-9A-Fa-f]/g, "");

      this.$emit("blur", item.value, index);
      this.dispatchBlur({ value: item.value });
    },
    keyup({ item, index, event }) {
      const { keyCode } = event;
      const value = item.value.trim();
      const nextIndex = index + 1;

      if (
        [
          KEY_CODE.Tab,
          KEY_CODE.Space,
          KEY_CODE.NumpadDecimal,
          KEY_CODE.NumpadComma,
        ].includes(keyCode) &&
        value
      ) {
        this.select({ index: nextIndex });

        return false;
      }
      if (
        (value.length === 2 || value === "00") &&
        (!isNaN(event.key) ||
          (keyCode >= KEY_CODE.KeyA && keyCode <= KEY_CODE.KeyF))
      ) {
        this.focusNext({ index: nextIndex });
        this.select({ index: nextIndex });

        return false;
      }
    },
    keydown({ item, index, event }) {
      const { target, key, keyCode, ctrlKey } = event;
      const value = item.value;
      const selectionStart = target?.selectionStart;
      const selectionEnd = target?.selectionEnd;
      const isSelected = selectionStart !== selectionEnd;
      const cursorPosition = getCursorPosition(target);
      const isfilterKeyCodes = this.filterKeyCodes.includes(keyCode);
      const nextIndex = index + 1;
      const lastIndex = index - 1;
      const newValue =
        isSelected &&
        !isfilterKeyCodes &&
        value.substr(0, selectionStart) + key + value.substr(selectionEnd);
      this.isDel =
        keyCode === KEY_CODE.Backspace || keyCode === KEY_CODE.Delete;

      if (
        keyCode === KEY_CODE.Backspace &&
        cursorPosition === 0 &&
        !selectionEnd
      ) {
        this.focus({ index: lastIndex });

        return false;
      }

      if (keyCode === KEY_CODE.ArrowLeft && cursorPosition === 0) {
        this.focusLast({ index: lastIndex });
        event.preventDefault();

        return false;
      }

      // NEXT 光标在最后位置时，按右方向键跳到下一个输入框
      if (keyCode === KEY_CODE.ArrowRight && cursorPosition === value.length) {
        this.focusNext({ index: nextIndex });
        event.preventDefault();

        return false;
      }

      if (keyCode === KEY_CODE.Enter) {
        this.$emit("enter");
      }

      const errorBool = isError({
        key,
        value,
        isSelected,
        isfilterKeyCodes,
        ctrlKey,
        keyCode,
        newValue,
        cursorPosition,
        Min: this.min[index],
        Max: this.max[index],
      });

      if (errorBool) {
        event.preventDefault();
        return false;
      }
    },
    paste({ item, index, event }) {
      const { type } = this;
      // 阻止默认粘贴行为
      event.preventDefault();
      // 获取粘贴板中的内容
      const pastedData = event.clipboardData.getData("text");
      const matchedList = extractIPAddresses({ text: pastedData, type });

      if (matchedList[0]) {
        this.setValue(matchedList[0]);
        this.inputEvent({ item, index, event });
      }
    },
    dispatchChange({ value }) {
      if (this.isDispatchChange) {
        this.dispatch("ElFormItem", "el.form.change", [value]);
      }
    },
    dispatchBlur({ value }) {
      if (this.isDispatchBlur) {
        this.dispatch("ElFormItem", "el.form.blur", [value]);
      }
    },
    validate(args = {}) {
      const { value = this.value } = args;

      return macValidator({ value });
    },
  },
};
