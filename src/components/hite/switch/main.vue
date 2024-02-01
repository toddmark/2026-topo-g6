<template>
  <el-switch
    :value="value"
    :disabled="disabled"
    :width="width"
    :activeIconClass="activeIconClass"
    :inactiveIconClass="inactiveIconClass"
    :activeText="activeText"
    :inactiveText="inactiveText"
    :activeColor="activeColor"
    :inactiveColor="inactiveColor"
    :activeValue="activeValue"
    :inactiveValue="inactiveValue"
    :name="name"
    :validateEvent="validateEvent"
    :id="id"
    @input="input"
    @change="change"
  >
    <slot></slot>
  </el-switch>
</template>

<script>
  export default {
    name: 'HiteSwitch',
    props: {
      value: {
        type: [Boolean, String, Number],
        default: false
      },
      disabled: {
        type: Boolean,
        default: false
      },
      width: {
        type: Number,
        default: 40
      },
      activeIconClass: {
        type: String,
        default: ''
      },
      inactiveIconClass: {
        type: String,
        default: ''
      },
      activeText: String,
      inactiveText: String,
      activeColor: {
        type: String,
        default: '#13ce66'
      },
      inactiveColor: {
        type: String,
        default: '#ff4949'
      },
      activeValue: {
        type: [Boolean, String, Number],
        default: true
      },
      inactiveValue: {
        type: [Boolean, String, Number],
        default: false
      },
      name: {
        type: String,
        default: ''
      },
      validateEvent: {
        type: Boolean,
        default: true
      },
      id: String
    },
    methods: {
      input(val) {
        this.$emit('input', val);
      },
      change(val) {
        this.$emit('change', val);
      }
    }
  };
</script>