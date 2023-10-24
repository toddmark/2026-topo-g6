<template>
  <hite-form label-width="120px">
    <main class="form-content">
      <hite-row>
        <hite-col :span="8">
          <hite-form-item label="同步">
            <hite-switch v-model="currentValue.syncElement"></hite-switch>
          </hite-form-item>
        </hite-col>
        <hite-col :span="8" v-if="currentValue.syncElement == true">
          <hite-form-item label="全部同步">
            <hite-switch v-model="currentValue.syncAll"></hite-switch>
          </hite-form-item>
        </hite-col>
        <hite-col :span="8" v-if="currentValue.syncElement == true">
          <hite-form-item label="同步线路">
            <hite-switch v-model="currentValue.syncLine"></hite-switch>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row v-if="currentValue.syncElement == true">
        <hite-col :span="23" v-if="currentValue.syncAll != true">
          <hite-form-item label="条件">
            <hite-button type="primary" @click="addFilter">新增</hite-button>
  
            <hite-form :model="currentValue" :rules="syncRules" label-position="right" label-width="120px"
              style="max-height: 480px; overflow: auto; margin-top: 8px;">
              <hite-card v-for="(item, index) in currentValue.syncRule" :key="item.id">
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
                      <hite-filter-panel v-model="item.conditions" :mode="'tree'" :columns="Object.values(__getMetaClass(item.resourceClass).properties)"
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
</template>

<script>
import resourceMeta from '@/app/components/meta/resource/index.vue'
export default {
  name: "TopoSyncConfig",
  components: {
    resourceMeta
  },
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {}
  },
  data() {
    return {
      syncRules: {},
      currentValue: this.value
    };
  },
  watch: {
    value: {
      handler(val) {
        this.currentValue = val;
      },
      deep: true
    },
    currentValue: {
      handler(val) {
        this.$emit("change", val);
      },
      deep: true
    }
  },
  methods: {
    addFilter() {
      if (this.currentValue.syncRule == null) {
        this.$set(this.currentValue, "syncRule", []);
      }
      this.currentValue.syncRule.push({});
    },
    deleteFilter(index) {
      this.currentValue.syncRule.splice(index, 1);
    },
    setCache(a,b,c){
    }
  },
};
</script>
<style lang="scss" scoped>
  .form-content {
    padding: 16px 40px 0 20px;
    .hite-card:nth-child(n + 2) {
      margin-top: 8px;
    }
  }
</style>
