<template>
  <el-badge
    :value="value"
    :max="max"
    :isDot="isDot"
    :hidden="hidden"
    :type="type"
  >
    <slot></slot>
  </el-badge>
</template>

<script>
  export default {
    name: 'HiteBadge',
    props: {
      value: [String, Number],
      max: Number,
      isDot: Boolean,
      hidden: Boolean,
      type: {
        type: String,
        validator(val) {
          return ['primary', 'success', 'warning', 'info', 'danger'].indexOf(val) > -1;
        }
      }
    },
  };
</script>