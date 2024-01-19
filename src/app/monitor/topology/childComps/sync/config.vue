// !abandon
<template>
  <hite-dialog title="同步设置" :visible.sync="visible" width="60%" @close="closeSync">
    <!-- <Sync v-if="this.data != null" v-model="data" /> -->
    <hite-form v-if="data != null" label-width="120px">
      <main class="form-content">
        <hite-row>
          <hite-col :span="3">
            <hite-form-item label="开启同步">
              <hite-switch v-model="data.syncElement"></hite-switch>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="" v-if="data.syncElement == true">
              <hite-checkbox v-model="data.syncAll" style="margin-left: 50px;" border>自动同步所有</hite-checkbox>
              <hite-checkbox v-model="data.syncLine" v-if="data.syncAll != true" border>线路</hite-checkbox>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row v-if="data.syncElement == true">
          <hite-col :span="23" v-if="data.syncAll != true">
            <hite-form-item label="同步条件">
              <hite-button type="primary" @click="addFilter">新增</hite-button>
              <hite-form :model="data" label-position="right" label-width="120px"
                style="max-height: 480px; overflow: auto; margin-top: 8px;">
                <hite-card v-for="(item, index) in data.syncRule" :key="item.id">
                  <!-- <div slot="header">标题</div> -->
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="资源类型">
                        <resource-meta v-model="item.resourceClass" :root="'Resource'" placeholder="请选择"></resource-meta>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12" style="padding-left: 16px;">
                      <hite-button type="text" @click="() => deleteFilter(index, item)">删除</hite-button>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="24">
                      <hite-form-item label="资源条件" v-if="item.resourceClass != null && item.resourceClass != ''">
                        <hite-filter-panel v-model="item.conditions" :mode="'tree'"
                          :columns="Object.values(__getMetaClass(item.resourceClass).properties)"
                          :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']"
                          v-if="item.resourceClass != null && item.resourceClass != ''"></hite-filter-panel>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                </hite-card>
              </hite-form>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </main>
    </hite-form>
    <span slot="footer" class="dialog-footer">
      <hite-button @click="closeSync">关闭</hite-button>
      <hite-button type="primary" @click="confirmSync">确定</hite-button>
    </span>
  </hite-dialog>
</template>

<script>
// import Sync from "./sync.vue";
import resourceMeta from '@/app/components/meta/resource/index.vue'
export default {
  name: "TopoSyncSet",
  model: {
    prop: ["value"],
    event: ["change"],
  },
  components: {
    resourceMeta,
    // Sync,
  },
  props: {
    value: {}
  },
  data() {
    return {
      data: null,
      visible: false,
    };
  },
  mounted() { },
  watch: {
    visible(val) {
      if (val) {
        this.data = JSON.parse(JSON.stringify(this.value));
      }
    }
  },
  methods: {
    confirmSync() {
      this.$emit("change", this.data);
      this.closeSync();
    },
    closeSync() {
      this.visible = false;
      this.data = null;
    },
    addFilter() {
      if (this.data.syncRule == null) {
        this.$set(this.data, "syncRule", []);
      }
      this.data.syncRule.push({});
    },
    deleteFilter(index) {
      this.data.syncRule.splice(index, 1);
    },
  },
};
</script>

<style lang="scss" scoped></style>
