<template>
  <el-menu-item
    :index="index"
    :route="route"
    :disabled="disabled"
  >
    <slot></slot>
  </el-menu-item>
</template>
<script>
  export default {
    name: 'HiteMenuItem',
    componentName: 'HiteMenuItem',
    props: {
      index: {
        default: null,
        validator: val => typeof val === 'string' || val === null
      },
      route: [String, Object],
      disabled: Boolean
    },
  }
</script>