<template>
  <el-aside :style="{ width }">
    <slot></slot>
  </el-aside>
</template>

<script>
  export default {
    name: 'HiteAside',

    props: {
      width: {
        type: String,
        default: '300px'
      }
    }
  };
</script>