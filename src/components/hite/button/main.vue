<template>
  <span v-if="visible">
    <el-button v-if="icon" :nativeType="nativeType" type="text" :loading="loading" :disabled="disabled"
      :autofocus="autofocus" @click="handleClick">
      <i v-if="icon.startsWith('el-')" :title="label" :class="icon" class="el-icon"
        style="width: 16px; height: 16px; font-size: 16px;" :style="{ opacity: disabled ? '0.6' : '1' }" />
      <i v-else-if="icon.startsWith('&\#x')" :title="label" class="iconfont"
        style="width: 16px; height: 16px; font-size: 16px;" v-html="icon" :style="{ opacity: disabled ? '0.6' : '1' }" />
      <svg-icon v-else :title="label" :icon-class="icon" style="width: 16px; height: 16px"
        :style="{ opacity: disabled ? '0.6' : '1' }" />
    </el-button>
    <el-button v-else :type="type" :size="size" :nativeType="nativeType" :loading="loading" :disabled="disabled"
      :plain="plain" :autofocus="autofocus" :round="round" :circle="circle" @click="handleClick"
      :style="type == 'text' ? {} : { 'min-width': '72px' }">
      <span v-if="label">{{ label }}</span>
      <slot></slot>
    </el-button>
    </span>
</template>

<script>

export default {
  name: 'HiteButton',
  props: {
    type: {
      type: String,
      default: 'default'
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
      default: 1000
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
  methods: {
    handleClick(evt) {
      if (this.timer) clearTimeout(this.timer);
      // 如果已经执行过，不再执行
      const callNow = !this.timer;
      this.timer = setTimeout(() => {
        this.timer = null;
      }, this.timeout)
      if (callNow) {
        this.$emit('click', evt)
      }
    }
  }
};
</script>