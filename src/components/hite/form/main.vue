<template>
  <el-form :model="model" :rules="rules" :labelPosition="labelPosition" :labelWidth="labelWidth"
    :labelSuffix="labelSuffix" :inline="inline" :inlineMessage="inlineMessage" :statusIcon="statusIcon"
    :showMessage="showMessage" :size="size" :disabled="disabled" :validateOnRuleChange="validateOnRuleChange"
    :hideRequiredAsterisk="hideRequiredAsterisk" ref="elForm" class="hite-form" @submit.native.prevent>
    <slot></slot>
  </el-form>
</template>

<script>
export default {
  name: 'HiteForm',
  props: {
    model: Object,
    rules: Object,
    labelPosition: String,
    labelWidth: { type: String},
    labelSuffix: {
      type: String,
      default: ''
    },
    inline: Boolean,
    inlineMessage: Boolean,
    statusIcon: Boolean,
    showMessage: {
      type: Boolean,
      default: true
    },
    size: String,
    disabled: Boolean,
    validateOnRuleChange: {
      type: Boolean,
      default: true
    },
    hideRequiredAsterisk: {
      type: Boolean,
      default: false
    },
  },
  methods: {
    validate(callback) {
      if(callback){
        this.$refs.elForm.validate((valid, unPassFields) => {
          callback(valid, unPassFields)
        })
      }else{
        return this.$refs.elForm.validate()
      }
    },
    clearValidate(props = []) {
      this.$refs.elForm.clearValidate(props)
    },
    validateField(props, cb) {
      this.$refs.elForm.validateField(props, cb)
    },
    resetFields(...args) {
      this.$refs.elForm.resetFields(...args);
    },
  }

};
</script>
