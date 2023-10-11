<template>
  <el-dialog title="同步设置" :visible.sync="dialogVisible" width="60%">
    <Sync v-bind="$attrs" />
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="dialogVisible = false">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import Sync from "./sync.vue";
export default {
  name: "TopoSyncSet",
  components: {
    Sync,
  },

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
