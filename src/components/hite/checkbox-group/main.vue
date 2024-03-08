<template>
  <el-checkbox-group
    :value="value"
    :disabled="disabled"
    :min="min"
    :max="max"
    :size="size"
    :fill="fill"
    :textColor="textColor"
    @input="input"
    @change="change"
    class="hite-check-group"
  >
    <slot></slot>
  </el-checkbox-group>
</template>

<script>
  export default {
    name: 'HiteCheckboxGroup',
    props: {
      value: {},
      disabled: Boolean,
      min: Number,
      max: Number,
      size: String,
      fill: String,
      textColor: String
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