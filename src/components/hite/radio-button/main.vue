<template>
  <el-radio-button
    class="hite-radio-button"
    :label="label"
    :disabled="disabled"
    :name="name"
    v-bind="$attrs"
  >
    <slot></slot>
  </el-radio-button>
</template>
<script>
  export default {
    name: 'HiteRadioButton',
    componentName: 'HiteRadioButton',
    props: {
      label: {},
      disabled: Boolean,
      name: String
    },
  }
</script>
