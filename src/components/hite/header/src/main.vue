<template>
  <el-header :style="{ height }">
    <slot></slot>
  </el-header>
</template>
<script>
  export default {
    name: 'HiteHeader',
    props: {
      height: {
        type: String,
        default: '60px'
      }
    },
  }
</script>