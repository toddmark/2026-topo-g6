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
    <svg-icon v-else-if="icon && !icon.startsWith('el-')" :icon-class="icon" style="width: 16px; height: 16px" :style="{opacity: disabled? '0.6': '1'}"/>
    <i v-else-if="icon" :class="icon" style="width: 16px; height: 16px"/>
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
    },
    methods: {
      handleClick(evt) {
        this.$emit('click', evt);
      }
    }
  };
</script>