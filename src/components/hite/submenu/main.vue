<template>
  <el-submenu
    :index="index"
    :showTimeout="showTimeout"
    :hideTimeout="hideTimeout"
    :popperClass="popperClass"
    :disabled="disabled"
    :popperAppendToBody="popperAppendToBody"
  >
    <template v-slot:title>
      <slot name="title"></slot>
    </template>
    <template v-slot:default>
      <slot></slot>
    </template>
  </el-submenu>
</template>
<script>
  export default {
    name: 'HiteSubmenu',
    componentName: 'HiteSubmenu',
    props: {
      index: {
        type: String,
        required: true
      },
      showTimeout: {
        type: Number,
        default: 300
      },
      hideTimeout: {
        type: Number,
        default: 300
      },
      popperClass: String,
      disabled: Boolean,
      popperAppendToBody: {
        type: Boolean,
        default: undefined
      }
    },
  }
</script>