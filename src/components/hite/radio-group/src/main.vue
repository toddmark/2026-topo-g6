<template>
  <el-radio-group 
    :value="value" 
    :size="size" 
    :fill="fill" 
    :textColor="textColor" 
    :disabled="disabled"
    @input="input"
    @change="change"
  >
    <slot></slot>
  </el-radio-group>
</template>
<script>
  export default {
    name: 'HiteRadioGroup',
    componentName: 'HiteRadioGroup',
    props: {
      value: {},
      size: String,
      fill: String,
      textColor: String,
      disabled: Boolean
    },
    methods: {
      change(model) {
        this.$emit('change', model);
      },
      input(val) {
        this.$emit('input', val)
      },
    }
  }
</script>