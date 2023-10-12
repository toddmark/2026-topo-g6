<template>
  <el-dialog
    title="提示"
    :visible.sync="dialogVisible"
    width="60%"
  >
    <span>这是一段信息</span>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: "BackgroundSet",

  data() {
    return {
      dialogVisible: false,
    };
  },

  mounted() {},

  methods: {},
};
</script>

<style lang="scss" scoped>
</style>
