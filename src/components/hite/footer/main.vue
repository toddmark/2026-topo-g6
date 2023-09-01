<template>
  <el-footer :style="{ height }">
    <slot></slot>
  </el-footer>
</template>

<script>
  export default {
    name: 'HiteFooter',
    props: {
      height: {
        type: String,
        default: '60px'
      }
    }
  };
</script>