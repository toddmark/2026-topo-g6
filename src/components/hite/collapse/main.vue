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
          return ['0','1','2','3','4','5','6','7','8','9'];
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