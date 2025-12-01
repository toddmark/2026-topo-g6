<template>
  <el-button v-if="icon && visible" :nativeType="nativeType" type="text" :loading="loading" :disabled="disabled"
    :autofocus="autofocus" @click="handleClick" :circle="circle">
    <template v-if="!loading">
      <i v-if="icon.startsWith('el-')" :title="label" :class="{ [icon]: true, 'el-icon-disabled': disabled }" class="el-icon"
        style="width: 16px; height: 16px; font-size: 16px;" :style="{ opacity: disabled ? '0.6' : '1' }" />
      <i v-else-if="icon.startsWith('&\#x')" :title="label" :class="{ iconfont: true, 'iconfont-disabled': disabled }"
        style="width: 16px; height: 16px; font-size: 16px;" v-html="icon" :style="{ opacity: disabled ? '0.6' : '1' }" />
      <svg-icon v-else :title="label" :icon-class="icon" :class="{ 'svg-icon-disabled': disabled }" style="width: 16px; height: 16px"
        :style="{ opacity: disabled ? '0.6' : '1' }" />
    </template>
  </el-button>
  <el-button v-else-if="visible" :type="type" :size="size" :nativeType="nativeType" :loading="loading" :disabled="disabled"
    :plain="plain" :autofocus="autofocus" :round="round" :circle="circle" @click="handleClick"
    :style="type == 'text' ? {} : { 'min-width': '72px' }">
    <span v-if="label">{{ label }}</span>
    <span ref="defaultSpan">
      <slot></slot>
    </span>
  </el-button>
</template>

<script>

export default {
  name: 'HiteButton',
  props: {
    type: {
      type: String,
      default: 'primary'
    },
    size: String,
    icon: {
      type: String,
      default: ''
    },
    nativeType: {
      type: String,
      default: 'button'
    },
    loading: Boolean,
    disabled: Boolean,
    plain: Boolean,
    autofocus: Boolean,
    round: Boolean,
    circle: Boolean,
    label: {
      type: String,
      default: ''
    },
    permission: String,
    timeout: {
      type: Number,
      default: 500
    },
  },
  data() {
    return {
      visible: false,
      timer: null,
    }
  },
  created() {
    if (!this.permission) {
      this.visible = true
    } else {
      const permissions = this.$store.getters.permissions
      if (permissions) {
        if (permissions.includes(this.permission)) {
          this.visible = true
        }
      }
    }
  },
  mounted() {
    this.handleTextOfDefaultSlot();
  },
  methods: {
    handleClick(evt) {
      if (this.timer) clearTimeout(this.timer);
      // 如果已经执行过，不再执行
      const callNow = !this.timer;
      this.timer = setTimeout(() => {
        this.timer = null;
        if (!callNow) {
          this.$emit('click', evt)
        }
      }, this.timeout)
      if (callNow) {
        this.$emit('click', evt)
      }
    },
    handleTextOfDefaultSlot() {
      const { type } = this;
      const { defaultSpan } = this.$refs;

      if (!defaultSpan || type === "text") return;

      const text = defaultSpan.innerText.replace(/\s+/g, "");

      if (text.length === 2) {
        defaultSpan.innerText = text.split("").join(" ");
      }
    },
  }
};
</script>

<style lang="scss" scoped>
.el-icon-disabled, .iconfont-disabled {
  color: var(--icon-disabled) !important;
}
::v-deep {
  .svg-icon.svg-icon-disabled {
    filter: drop-shadow(#8E8E8E 1000000px 0);
		transform: translateX(-1000000px);
  }
}
</style>
