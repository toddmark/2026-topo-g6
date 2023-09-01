<template>
  <el-collapse
    :accordion="accordion"
    :value="value"
    @input="input"
    @change="change"
    class="hite-collapse"
  >
    <slot></slot>
  </el-collapse>
</template>

<script>
  export default {
    name: 'HiteCollapse',
    props: {
      accordion: Boolean,
      value: {
        type: [Array, String, Number],
        default() {
          return [];
        }
      }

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