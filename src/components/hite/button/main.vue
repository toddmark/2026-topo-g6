<template>
  <el-button 
    :type="type"
    :size="size"
    :nativeType="nativeType"
    :loading="loading"
    :disabled="disabled"
    :plain="plain"
    :autofocus="autofocus"
    :round="round"
    :circle="circle"
    @click="handleClick"
  >
    <span v-if="!icon && label">{{label}}</span>
    <svg-icon v-else-if="icon && !icon.startsWith('el-') && !icon.startsWith('&\#x')" :title="label" :icon-class="icon" style="width: 16px; height: 16px" :style="{opacity: disabled? '0.6': '1'}"/>
    <i v-else-if="icon && icon.startsWith('el-')" :title="label" :class="icon" class="el-icon" style="width: 16px; height: 16px; font-size: 16px;" :style="{opacity: disabled? '0.6': '1'}"/>
    <i v-else-if="icon && icon.startsWith('&\#x')" :title="label" class="iconfont" style="width: 16px; height: 16px; font-size: 16px;" v-html="icon" :style="{opacity: disabled? '0.6': '1'}"/>
    <slot></slot>
  </el-button>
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
      timeout: {
        type: Number,
        default: 1000
      },
    },
    data() {
      return {
        timer: null,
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