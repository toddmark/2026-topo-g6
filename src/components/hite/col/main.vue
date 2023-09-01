<template>
  <el-col
    :span="span"
    :tag="tag"
    :offset="offset"
    :pull="pull"
    :push="push"
    :xs="xs"
    :sm="sm"
    :md="md"
    :lg="lg"
    :xl="xl"
  >
    <slot></slot>
  </el-col>
</template>

<script>
  export default {
    name: 'HiteCol',
    props: {
      span: {
        type: Number,
        default: 24
      },
      tag: {
        type: String,
        default: 'div'
      },
      offset: Number,
      pull: Number,
      push: Number,
      xs: [Number, Object],
      sm: [Number, Object],
      md: [Number, Object],
      lg: [Number, Object],
      xl: [Number, Object]
    },

  };
</script>