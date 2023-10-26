<template>
  <div style="height: 100%; width: 100%;"><el-link style="height: 100%; width: 100%;" type="info">{{info}}</el-link></div>
</template>

<script>
export default {
  name: "hite-no-data",
  props: {
    info: {
      type: String,
      default: "数据已删除!"
    }
  },
  data() {
    return {
    };
  },
  computed: {
  },
  watch: {
  },
  methods: {
  }
};
</script>
