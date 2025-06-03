<template>
  <hite-input
    ref="password"
    v-model="inputValue"
    :disabled="disabled"
    :readonly="readonly"
    :maxlength="maxlength"
    type="text"
    :class="[{ pshide: passwordType === 'password' && inputValue!= null && inputValue !== '' }, 'password']"
    :placeholder="placeholder"
    autocomplete="off"
    @keyup.native="checkCapslock"
    @blur="capsTooltip = false"
    v-on="$listeners"
    v-bind="$attrs"
    class="hite-input-password"
    >
    <span
      v-if="isShowPwdSwitch"
      slot="suffix"
      class="show-pwd"
      @click="showPwd"
    >
      <svg-icon :title="iconTitle" :icon-class="iconClass" />
    </span>
  </hite-input>
</template>

<script>
  export default {
    name: 'HiteInputPassword',
    inheritAttrs: false,
    props: {
      value: String,
      disabled: {
        type: Boolean,
        default: false
      },
      readonly: {
        type: Boolean,
        default: false
      },
      placeholder: {
        type: String,
        default: '请输入密码'
      },
      maxlength:{
        type: [String, Number],
        default() {
          return 255
        }
      },
      // 是否始终加密，不显示切换按钮
      alwaysEncrypted: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        passwordType: 'password',
        capsTooltip: false,
      }
    },
    computed: {
      inputValue: {
        get() {
          return this.value
        },
        set(value) {
          this.$emit('input', value);
        }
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
    methods: {
      focus() {
        this.$refs.password.focus()
      },
      checkCapslock(e) {
        const { key } = e
        this.capsTooltip = key && key.length === 1 && (key >= 'A' && key <= 'Z')
      },
      showPwd() {
        // 如果密码加密，则不显示明文
        if (this.alwaysEncrypted) return;

        if (this.passwordType === 'password') {
          this.passwordType = ''
        } else {
          this.passwordType = 'password'
        }
        this.$nextTick(() => {
          this.$refs.password.focus()
        })
      },
    }
  }
</script>
<style lang="scss" scoped>
  .hite-input-password {
    &.pshide {
      ::v-deep .el-input__inner {
        font-family: text-security-disc;
        -webkit-text-security:disc;
        -ms-text-security:disc;
        -moz-text-security:disc;
        -o-text-security:disc;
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
  }
</style>
