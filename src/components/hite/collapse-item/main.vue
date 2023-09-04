<template>
  <el-collapse-item
    :title="title"
    :name="name"
    :disabled="disabled"
  >
    <template v-slot:title>
      <slot name="title"></slot>
    </template>
    <template v-slot:default>
      <slot></slot>
    </template>
  </el-collapse-item>
</template>

<script>
  export default {
    name: 'HiteCollapseItem',
    props: {
      title: String,
      name: {
        type: [String, Number]
      },
      disabled: Boolean
    },
  };
</script>