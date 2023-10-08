<template>
  <el-form 
    :model="model"
    :rules="rules"
    :labelPosition="labelPosition"
    :labelWidth="labelWidth"
    :labelSuffix="labelSuffix"
    :inline="inline"
    :inlineMessage="inlineMessage"
    :statusIcon="statusIcon"
    :showMessage="showMessage"
    :size="size"
    :disabled="disabled"
    :validateOnRuleChange="validateOnRuleChange"
    :hideRequiredAsterisk="hideRequiredAsterisk"
    ref="elForm"
    >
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
      labelWidth: String,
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
        this.$refs.elForm.validate((valid, unPassFields) => {
          if(!valid && unPassFields != null) {
            const msg = Object.values(unPassFields)[0][0].message
            this.$message({
              message: msg,
              type: 'warning',
            });
          }
          callback(valid, unPassFields)
        })
      },
      clearValidate(props = []) {
        this.$refs.elForm.clearValidate(props)
      },
      validateField(props, cb) {
        this.$refs.elForm.validateField(props, cb)
      }
    }
    
  };
</script>