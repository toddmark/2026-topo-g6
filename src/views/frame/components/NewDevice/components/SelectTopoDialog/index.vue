<template>
  <hite-dialog
    class="common-dialog select-topo-dialog"
    :visible="visible"
    title="入库"
    width="560px"
    @close="close"
  >
    <div class="dialog-wrapper">
      <div class="dialog-content">
        <div class="tips">
          <div class="tip" v-for="(tip, index) in tips" :key="tip">
            {{ `${index + 1}.${tip}` }}
          </div>
        </div>
        <hite-form
          class="select-topo-form"
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="80px"
          ref="form"
        >
          <hite-row>
            <hite-col :span="24">
              <hite-form-item label="拓扑图名称" key="topoValue">
                <hite-cascader
                  v-model="form.topoValue"
                  :options="tree"
                  :props="{
                    emitPath: false,
                    multiple: true,
                  }"
                  placeholder="可搜索拓扑图名称"
                  filterable
                  clearable
                >
                </hite-cascader>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">关闭</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </span>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px 24px 11px;
  max-height: 50vh;
  overflow: auto;
}

.tips {
  padding: 4px 8px;
  background: rgba(20, 137, 244, 0.1);
  border-radius: 2px;
  font-weight: 400;
  font-size: 14px;
  color: var(--hite-main-table-button-selected-bg-color);
  line-height: 20px;
  text-align: left;
}

.select-topo-form {
  padding-top: 8px;
  ::v-deep {
    .el-form-item {
      padding-right: 0 !important;
    }
  }
}
</style>
