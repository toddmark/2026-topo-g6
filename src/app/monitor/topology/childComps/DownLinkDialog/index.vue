<template>
  <hite-dialog
    class="common-dialog downLink-dialog"
    :visible.sync="config.visible"
    title="下挂设备"
    width="80%"
    top="7vh"
    :show-close="true"
    @close="dialogCloseHandler"
  >
    <div class="dialog-wrapper" v-loading="config.loading">
      <TopoBox
        v-if="config.visible && !config.loading"
        ref="topoBox"
        :data="config.topoData"
        :layoutMap="config.layoutMap"
        :initParams="config.initParams"
        @afterFirstLayout="afterFirstLayout"
      />
    </div>
  </hite-dialog>
</template>
<script>
import TopoBox from "@/app/components/topoBox/index.vue";
import { executeAnimation } from "@/app/components/topoBox/utils/index";

export default {
  name: "DownLinkDialog",
  components: { TopoBox },
  props: {
    config: {
      type: Object,
      default: () => ({}),
    },
  },
  methods: {
    dialogCloseHandler() {
      this.config.visible = false;
    },
    afterFirstLayout() {
      const { topoBox } = this.$refs;
      const { topo } = topoBox.$refs;
      const { graph } = topo.G6UtilIns;

      const { ip } = this.config.model;
      const target = graph.findById(ip);

      if (target) {
        // 精确点击
        target.setState("selected", true);
        executeAnimation({ node: target, graph });
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.downLink-dialog {
  ::v-deep {
    .el-dialog {
      height: 86vh;
      display: flex;
      flex-direction: column;
      .el-dialog__header {
        min-height: 36px;
      }
      .el-dialog__body {
        flex: 1;
        .dialog-wrapper {
          height: 100%;
          padding: 0;
        }
      }
    }
  }
}
</style>
