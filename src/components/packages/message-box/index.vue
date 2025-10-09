<template>
  <hite-dialog
    class="common-dialog message-box-dialog"
    :class="dialogClass"
    :visible.sync="visible"
    :title="title"
    v-bind="this"
  >
    <div class="dialog-wrapper">
      <div class="message-container">
        <div
          :class="['el-message-box__status', icon]"
          v-if="icon && message !== ''"
        ></div>
        <div class="el-message-box__message" v-if="message !== ''">
          <slot>
            <p v-if="!dangerouslyUseHTMLString">{{ message }}</p>
            <p v-else v-html="message"></p>
          </slot>
        </div>
      </div>
      <div class="el-message-box__input" v-show="showInput">
        <el-input
          v-model="inputValue"
          :type="inputType"
          @keydown.enter.native="handleInputEnter"
          :placeholder="inputPlaceholder"
          ref="input"
        ></el-input>
        <div
          class="el-message-box__errormsg"
          :style="{ visibility: !!editorErrorMessage ? 'visible' : 'hidden' }"
        >
          {{ editorErrorMessage }}
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <template v-if="buttons.length > 0">
        <hite-button
          v-for="button in buttons"
          v-bind="button.props"
          :key="button.key"
          @click="handleCustomAction(button)"
          >{{ button.text }}</hite-button
        >
      </template>
      <template v-else>
        <hite-button
          v-if="showCancelButton"
          type="default"
          @click="handleAction('cancel')"
          >{{ cancelButtonText }}</hite-button
        >
        <hite-button @click="handleAction('confirm')">{{ confirmButtonText }}</hite-button>
      </template>
    </span>
  </hite-dialog>
</template>

<script>
import { addClass, removeClass } from "@/components/packages/utils/dom";

const typeMap = {
  success: "success",
  info: "info",
  warning: "warning",
  error: "error",
};

export default {
  name: "MessageBox",
  props: {
    // visible: {
    //   type: Boolean,
    //   default: false,
    // },
  },
  data() {
    return {
      uid: 1,
      visible: false,
      title: undefined,
      message: "",
      type: "",
      iconClass: "",
      customClass: "",
      dialogClass: "",
      showInput: false,
      inputValue: null,
      inputPlaceholder: "",
      inputType: "text",
      inputPattern: null,
      inputValidator: null,
      inputErrorMessage: "",
      showConfirmButton: true,
      showCancelButton: false,
      action: "",
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      confirmButtonLoading: false,
      cancelButtonLoading: false,
      confirmButtonClass: "",
      confirmButtonDisabled: false,
      cancelButtonClass: "",
      buttons: [],
      editorErrorMessage: null,
      callback: null,
      dangerouslyUseHTMLString: false,
      focusAfterClosed: null,
      isOnComposition: false,
      distinguishCancelAndClose: false,
      top: "35vh",
    };
  },
  computed: {
    icon() {
      const { type, iconClass } = this;
      return (
        iconClass || (type && typeMap[type] ? `el-icon-${typeMap[type]}` : "")
      );
    },
  },
  methods: {
    getSafeClose() {
      const currentId = this.uid;
      return () => {
        this.$nextTick(() => {
          if (currentId === this.uid) this.doClose();
        });
      };
    },
    validate() {
      if (this.$type === "prompt") {
        const inputPattern = this.inputPattern;
        if (inputPattern && !inputPattern.test(this.inputValue || "")) {
          this.editorErrorMessage =
            this.inputErrorMessage || this.editorErrorMessage;
          addClass(this.getInputElement(), "invalid");
          return false;
        }
        const inputValidator = this.inputValidator;
        if (typeof inputValidator === "function") {
          const validateResult = inputValidator(this.inputValue);
          if (validateResult === false) {
            this.editorErrorMessage =
              this.inputErrorMessage || this.editorErrorMessage;
            addClass(this.getInputElement(), "invalid");
            return false;
          }
          if (typeof validateResult === "string") {
            this.editorErrorMessage = validateResult;
            addClass(this.getInputElement(), "invalid");
            return false;
          }
        }
      }
      this.editorErrorMessage = "";
      removeClass(this.getInputElement(), "invalid");
      return true;
    },
    handleAction(action) {
      if (this.$type === "prompt" && action === "confirm" && !this.validate()) {
        return;
      }

      this.action = action;
      if (typeof this.beforeClose === "function") {
        this.close = this.getSafeClose();
        this.beforeClose(action, this, this.close);
      } else {
        this.doClose();
      }
    },
    handleCustomAction(button) {
      if (this.$type === "prompt" && action === "confirm" && !this.validate()) {
        return;
      }

      this.action = button.action;

      if (typeof this.beforeClose === "function") {
        this.close = this.getSafeClose();
        this.beforeClose(action, this, this.close);
      } else {
        this.doClose();
      }
    },
    doClose() {
      if (!this.visible) return;
      this.visible = false;
      setTimeout(() => {
        //至于这里为什么模仿element要用settimeout包一下回调放入下一次事件循环执行
        //我认为应该是跟beforeClose有关 如果用户配置了beforeClose 也传入了callback //自己手动去调用第三个参数也就是this.close去关闭弹窗
        //然后关闭后面又写了其他执行代码即使有nexttick代码也应该晚于这些代码执行
        //不是settimeout的话 callback会先于其他代码执行
        //这时候 跟事件循环 回调函数应该的执行时机明显不符 这个不是太重要但迷惑了半天
        if (this.action) this.callback(this.action, this);
      });
    },
    handleInputEnter() {
      if (this.inputType !== "textarea") {
        return this.handleAction("confirm");
      }
    },
    getInputElement() {
      const inputRefs = this.$refs.input.$refs;
      return inputRefs.input || inputRefs.textarea;
    },
  },
};
</script>

<style lang="scss">
.message-box-dialog {
  .dialog-wrapper {
    padding: 10px 15px;
    color: var(--basic-font-color);
  }
}
</style>
