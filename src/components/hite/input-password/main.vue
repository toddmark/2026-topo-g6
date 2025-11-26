<template>
  <hite-input
    ref="password"
    v-model="inputValue"
    :disabled="disabled"
    :readonly="readonly"
    :maxlength="maxlength"
    :type="passwordType"
    :class="[
      {
        pshide:
          passwordType === 'password' &&
          inputValue != null &&
          inputValue !== '',
      },
      'password',
    ]"
    :placeholder="placeholder"
    autocomplete="off"
    @keyup.native="checkCapslock"
    @blur="capsTooltip = false"
    v-on="$listeners"
    v-bind="$attrs"
    class="hite-input-password"
  >
    <template slot="prefix">
      <slot name="prefix"></slot>
    </template>
    <span
      v-if="isShowPwdSwitch"
      slot="suffix"
      class="show-pwd"
      @click="handleClick"
      @mousedown="handleMouseDown"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
    >
      <svg-icon :title="iconTitle" :icon-class="iconClass" />
    </span>
  </hite-input>
</template>

<!--
 * 密码输入框组件
 * 支持两种密码显示模式：
 * 1. 点击切换模式（默认）：点击眼睛图标在明文和密文之间切换
 * 2. 按住显示模式：按住鼠标时显示明文，松开后恢复密文
 *
 * @example
 * <!-- 默认点击切换模式 -->
 * <hite-input-password v-model="password1" />
 *
 * <!-- 按住显示模式 -->
 * <hite-input-password v-model="password2" show-mode="hold" />
 *
 * <!-- 始终加密，不显示切换按钮 -->
 * <hite-input-password v-model="password3" :always-encrypted="true" />
 */
<script>
export default {
  name: "HiteInputPassword",
  inheritAttrs: false,
  // 组件属性
  props: {
    value: String,
    disabled: {
      type: Boolean,
      default: false,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    placeholder: {
      type: String,
      default: "请输入密码",
    },
    maxlength: {
      type: [String, Number],
      default() {
        return 255;
      },
    },
    // 是否始终加密，不显示切换按钮
    alwaysEncrypted: {
      type: Boolean,
      default: false,
    },
    // 密码显示模式：'click' - 点击切换明文/密文（默认）；'hold' - 按住显示明文，松手恢复密文
    showMode: {
      type: String,
      default: 'click',
      validator: (value) => ['click', 'hold'].includes(value)
    },
  },
  /**
   * 组件数据
   * @returns {Object} 组件数据对象
   */
  data() {
    return {
      /**
       * 密码输入框类型，'password' 表示密文，'' 表示明文
       */
      passwordType: "password",
      /**
       * 是否显示大写锁定提示
       */
      capsTooltip: false,
    };
  },
  /**
   * 计算属性
   */
  computed: {
    /**
     * 组件值
     */
    inputValue: {
      get() {
        return this.value;
      },
      set(value) {
        this.$emit("input", value);
      },
    },
    iconTitle() {
      return this.passwordType === "password" ? "显示密码" : "隐藏密码";
    },
    iconClass() {
      return this.passwordType === "password" ? "eye" : "eye-open";
    },
    isShowPwdSwitch() {
      return !this.alwaysEncrypted;
    },
  },
  /**
   * 监听器
   */
  watch: {
    alwaysEncrypted: {
      handler(val) {
        if (val) {
          this.passwordType = "password";
        }
      },
      immediate: true,
    },
  },
  /**
   * 组件方法
   */
  methods: {
    /**
     * 使密码输入框获取焦点
     */
    focus() {
      this.$refs.password.focus();
    },
    /**
     * 检查是否启用了大写锁定
     * @param {KeyboardEvent} e 键盘事件对象
     */
    checkCapslock(e) {
      const { key } = e;
      this.capsTooltip = key && key.length === 1 && key >= 'A' && key <= 'Z' && !(e.shiftKey && e.key === key.toUpperCase());
    },
    /**
     * 切换密码可见性
     */
    showPwd() {
      if (this.passwordType === 'password') {
        this.passwordType = '';
      } else {
        this.passwordType = 'password';
      }
      this.$nextTick(() => {
        this.focus();
      });
    },
    /**
     * 处理点击事件，在 click 模式下切换密码可见性
     */
    handleClick() {
      if (this.showMode === 'click') {
        this.showPwd();
      }
    },
    /**
     * 处理鼠标按下事件，在 hold 模式下显示明文
     */
    handleMouseDown() {
      if (this.showMode === 'hold') {
        this.passwordType = '';
      }
    },
    /**
     * 处理鼠标弹起/离开事件，在 hold 模式下恢复密文
     */
    handleMouseUp() {
      if (this.showMode === 'hold') {
        this.passwordType = 'password';
        this.focus();
      }
    },
  },
};
</script>
<!-- 组件样式 -->
<style lang="scss" scoped>
.hite-input-password {
  &.pshide {
    ::v-deep .el-input__inner {
      font-family: text-security-disc;
      -webkit-text-security: disc;
      -ms-text-security: disc;
      -moz-text-security: disc;
      -o-text-security: disc;
      &::placeholder {
        font-family: Microsoft YaHei;
      }
      &::-webkit-input-placeholder {
        font-family: Microsoft YaHei;
      }
      &::-moz-placeholder {
        font-family: Microsoft YaHei;
      }
      &::-ms-input-placeholder {
        font-family: Microsoft YaHei;
      }
    }
  }
  ::v-deep {
    .el-input__inner {
      padding: 0px 23px 0 12px;
    }
  }
  .show-pwd {
    cursor: pointer;
    padding: 10px 0;
  }
}
</style>
