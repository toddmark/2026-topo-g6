<template>
  <div>
    <hite-dialog :title="type === 'performance'? '性能详情': type === 'resource'? '资源详情': '详情'" :visible.sync="ipTableVisible" width="1200px" @close="closeIpTableDialog">
      <div class="dialog-wrapper">
        <performance-detail v-if="type === 'performance'" :meta="meta" :id="id"/>
        <resource-view v-else-if="type === 'resource'" :meta="meta" :id="id"/>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeIpTableDialog">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import performanceDetail from '@/app/monitor/performance/detail.vue';
import resourceView from '@/app/resource/db/view.vue';

import {
  executeAnimation
} from "@/app/monitor/topology/g6Assets/utils";
export default {
  name: "ResourcePerformanceView",
  components: {
    performanceDetail,
    resourceView
  },

  props: {
  },

  data() {
    return {
      meta: '',
      id: null,
      type: '',
      ipTableVisible: false
    };
  },
  watch: {
  },

  mounted() {},

  methods: {
    openDialog(resourceClass, resourceId, type) {
      this.meta = resourceClass
      this.id = resourceId
      this.type = type
      this.ipTableVisible = true
    },
    closeIpTableDialog() {
      this.ipTableVisible = false
    },
    async toResourceView(row) {
      const formName = this.__getMetaForm(row.metaClass, "RESOURCE", "performance");
      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.id,
      });

      if (resourceStatus === "exist") {
        this.closeIpTableDialog()
        this.$nextTick(() => {
          this.$toPage({ name: "resourceView", params: { id: row.id, meta: row.metaClass } });
        })
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    async toPerformanceView(row) {
      const formName = this.__getMetaForm(row.metaClass, "RESOURCE", "performance");
      if(formName === 'perf_default') {
        this.$message.warning(this.__getMetaLabel(row.metaClass) + "不可跳转性能详情页")
        return
      }
      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: row.id,
      });

      if (resourceStatus === "exist") {
        this.closeIpTableDialog()
        this.$nextTick(() => {
          this.$toPage({ name: "performanceDetail", params: { id: row.id, meta: row.metaClass } });
        })
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.content {
  padding: 20px;
  height: 400px;
}
</style>
