<template>
  <el-row
    :tag="tag"
    :gutter="gutter"
    :type="type"
    :justify="justify"
    :align="align"
  >
    <slot></slot>
  </el-row>
</template>

<script>
  export default {
    name: 'HiteRow',
    props: {
      tag: {
        type: String,
        default: 'div'
      },
      gutter: Number,
      type: String,
      justify: {
        type: String,
        default: 'start'
      },
      align: String
    },

  };
</script>