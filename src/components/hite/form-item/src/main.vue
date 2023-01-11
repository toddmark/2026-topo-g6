<template>
  <el-form-item
    :label="label"
    :labelWidth="labelWidth"
    :prop="prop"
    :required="required"
    :rules="rules"
    :error="error"
    :validateStatus="validateStatus"
    :for="myFor"
    :inlineMessage="inlineMessage"
    :showMessage="showMessage"
    :size="size"
  >
    <template v-slot:default>
      <slot></slot>
    </template>
    <template v-slot:label>
      <slot name="label"></slot>
    </template>
    <template v-slot:error>
      <slot name="error"></slot>
    </template>
  </el-form-item>
</template>

<script>
  export default {
    name: 'HiteFormItem',
    props: {
      label: String,
      labelWidth: String,
      prop: String,
      required: {
        type: Boolean,
        default: undefined
      },
      rules: [Object, Array],
      error: String,
      validateStatus: String,
      for: String,
      inlineMessage: {
        type: [String, Boolean],
        default: ''
      },
      showMessage: {
        type: Boolean,
        default: true
      },
      size: String
    },
    computed: {
      myFor() {
        return this.for
      },
    }
  };
</script>