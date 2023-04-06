<template>
  <el-row>
  </el-row>
</template>

<script>

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {}
  },
  data() {
    return {
      currentValue: null,
    };
  },
  created() {
  },
  watch: {
    value: {
      handler(val) {
        if (val == null) {
          this.currentValue = {};
        } else {
          this.currentValue = val;
        }
      },
      immediate: true
    },
    currentValue: {
      handler(val) {
        this.$emit("change", val);
      },
    }
  },
  components: {},
  methods: {
  },
  computed: {
  }
};
</script>
