<template>
  <el-checkbox
    :value="value"
    :label="label"
    :indeterminate="indeterminate"
    :disabled="disabled"
    :checked="checked"
    :name="name"
    :trueLabel="trueLabel"
    :falseLabel="falseLabel"
    :id="id"
    :controls="controls"
    :border="border"
    :size="size"
    @input="input"
    @change="change"
    class="hite-checkbox"
  >
    <slot></slot>
  </el-checkbox>
</template>

<script>
  export default {
    name: 'HiteCheckbox',
    props: {
      value: {},
      label: {},
      indeterminate: Boolean,
      disabled: Boolean,
      checked: Boolean,
      name: String,
      trueLabel: [String, Number],
      falseLabel: [String, Number],
      id: String, /* 当indeterminate为真时，为controls提供相关连的checkbox的id，表明元素间的控制关系*/
      controls: String, /* 当indeterminate为真时，为controls提供相关连的checkbox的id，表明元素间的控制关系*/
      border: Boolean,
      size: String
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