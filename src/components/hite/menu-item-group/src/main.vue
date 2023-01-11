<template>
  <el-menu-item-group
    :title="title"
  >
    <slot></slot>
  </el-menu-item-group>
</template>
<script>
  export default {
    name: 'HiteMenuItemGroup',
    componentName: 'HiteMenuItemGroup',
    props: {
      title: {
        type: String
      }
    },
  }
</script>