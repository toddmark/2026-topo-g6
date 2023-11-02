<template>
  <el-dialog title="同步设置" :visible.sync="dialogVisible" width="60%">
    <Sync v-bind="data" />
    <span slot="footer" class="dialog-footer">
      <hite-button @click="closeSync">关闭</hite-button>
      <hite-button type="primary" @click="confirmSync">确定</hite-button>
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
  props:{
    value:{}
  },
  data() {
    return {
      data: JSON.parse(JSON.stringify(this.value)),
      dialogVisible: false,
    };
  },
  mounted() {},
  methods: {
    confirmSync(){
      this.value = this.data;
      this.closeSync();
    },
    closeSync(){
      this.data
      this.dialogVisible = false;
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
