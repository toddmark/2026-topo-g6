<template>
  <div>
    <hite-dialog v-if="ipTableVisible" :title="title" :visible.sync="ipTableVisible"
      :width="getWidth()" :before-close="beforeCloseDialog">
      <div class="dialog-wrapper">
        <performance-detail v-if="type === 'performance'" :meta="meta" :id="id" />
        <template v-else-if="type === 'resource'">
          <resource-edit
            v-if="resourceEditable"
            ref="resourceEdit"
            :meta="meta"
            :id="id"
            @updateUnsave="updateUnsave"
          />
          <resource-view v-else :meta="meta" :id="id" />
        </template>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeIpTableDialog">关闭</hite-button>
        <!-- <hite-button @click="edit" v-if="type === 'resource' && mode === 'readonly'" key="readonly">编辑</hite-button> -->
        <hite-button
          v-if="type === 'resource' && resourceEditable"
          key="edit"
          :disabled="!unsave"
          @click="save"
          >保存</hite-button
        >
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import performanceDetail from '@/app/monitor/performance/detail.vue';
import resourceView from '@/app/resource/db/view.vue';
import resourceEdit from '@/app/resource/db/edit.vue';

import {
  executeAnimation
} from "@/app/monitor/topology/g6Assets/utils";
import { isLowResolution } from '@/utils';
export default {
  name: "ResourcePerformanceView",
  components: {
    performanceDetail,
    resourceView,
    resourceEdit
  },

  props: {
  },

  data() {
    return {
      meta: '',
      id: null,
      type: '',
      ipTableVisible: false,
      mode: 'readonly',
      label: "",
      ip: "",
      unsave: false,
    };
  },

  computed: {
    resourceEditable() {
      return (
        this.$ifLikeAdministrator() ||
        this.$hasPermission(`cmdb:resource:${this.meta}:edit`)
      );
    },
    title() {
      const list = [];
      const titleMap = {
        performance: "性能详情",
        resource: "资源详情",
      };
      const title = titleMap[this.type] || "详情";
      const { label = "", ip = "" } = this;
      let subTitle = "";

      if (label) {
        subTitle = label;

        if (ip) {
          subTitle += `(${ip})`;
        }
      } else {
        subTitle = ip;
      }

      list.push(title);

      if (subTitle) {
        list.push(subTitle);
      }

      return list.join(" - ");
    },
  },

  watch: {
  },

  mounted() {},

  methods: {
    getWidth() {
      if (true || isLowResolution()) {
        return '800px';
      }
      return this.type === 'performance' ? '1400px' : '1200px'
    },

    openDialog(resourceClass, resourceId, type, data = {}) {
      const { label = "", ip = "" } = data;
      this.meta = resourceClass
      this.id = resourceId
      this.type = type
      this.label = label
      this.ip = ip
      this.ipTableVisible = true
    },
    closeIpTableDialog() {
      if(this.type === 'resource') {
        if(this.resourceEditable && this.$refs.resourceEdit.unsave) {
          this.mode = 'readonly'
          this.$hiteConfirm('有数据未保存，确定要关闭吗?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.ipTableVisible = false
            this.mode = 'readonly'
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        } else {
          this.ipTableVisible = false
          this.mode = 'readonly'
        }
      } else {
        this.ipTableVisible = false
        this.mode = 'readonly'
      }
    },
    beforeCloseDialog(done) {
      if(this.type === 'resource') {
        if(this.resourceEditable && this.$refs.resourceEdit.unsave) {
          this.$hiteConfirm('有数据未保存，确定要关闭吗?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            // this.ipTableVisible = false
            done()
            this.mode = 'readonly'
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        } else {
          // this.ipTableVisible = false
          done()
          this.mode = 'readonly'
        }
      } else {
        // this.ipTableVisible = false
        done()
        this.mode = 'readonly'
      }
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
    updateUnsave(args = {}) {
      const { unsaveObj } = args;
      this.unsave = unsaveObj.object;
    },
    edit () {
      this.mode = 'edit'
    },
    save() {
      this.$refs.resourceEdit.save().then(() => {
        this.$refs.resourceEdit.unsave = false;
        this.closeIpTableDialog()
        this.$emit("refreshTopo");
      })
    }
  },
};
</script>

<style lang="scss" scoped>
.content {
  padding: 20px;
  height: 400px;
}
</style>
