<template>
  <el-radio 
    :value="value" 
    :label="label" 
    :disabled="disabled" 
    :name="name" 
    :border="border" 
    :size="size"
    @input="input"
    @change="change"
  >
    <slot></slot>
  </el-radio>
</template>
<script>
  export default {
    name: 'HiteRadio',
    componentName: 'HiteRadio',
    props: {
      value: {},
      label: {},
      disabled: Boolean,
      name: String,
      border: Boolean,
      size: String
    },
    methods: {
      input(val) {
        this.$emit('input', val);
      },
      change(model) {
        this.$emit('change', model);
      },
    }
  }
</script>