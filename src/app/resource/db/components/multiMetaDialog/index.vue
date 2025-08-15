<template>
  <hite-dialog
    class="common-dialog multi-meta-dialog"
    title="批量切换类型"
    :visible="visible"
    width="1100px"
    top="9vh"
    @close="close"
  >
    <div
      v-hite-loading-progress="processCfg.loading"
      :element-progress-loading-text="processCfg.text"
      :element-progress-loading-attrs="JSON.stringify(processCfg.progress)"
      :element-progress-loading-text-dot="processCfg.textDot"
    >
      <div class="dialog-wrapper" v-loading="loading">
        <hite-form
          label-width="80px"
          :model="form"
          :rules="rules"
          ref="form"
          class="dialog-form"
        >
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="转换类型" prop="metaClass">
                <resource-meta
                  v-model="form.metaClass"
                  :childFilter="childFilter"
                  :ignore="ignore"
                  first
                  only-show-leaf-node
                ></resource-meta>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
        <hite-static-table
          v-if="ifShowTable"
          :config="tableConfig"
          :value="value"
          sortable="custom"
          @sortChange="handleSortChange"
        >
          <template v-slot:row="scope">
            <template
              v-if="
                ['_queryLinksStatus', '_nodeStatus', '_linksStatus'].includes(
                  scope.column.name
                )
              "
            >
              <hite-cell-tooltip
                :value="getStatusText(scope.row[scope.column.name])"
                use-default-slot
              >
                <span :class="getStatusColor(scope.row[scope.column.name])">
                  {{ getStatusText(scope.row[scope.column.name]) }}
                </span>
              </hite-cell-tooltip>
            </template>
          </template>
        </hite-static-table>
      </div>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
      v-loading="loading || processCfg.loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </span></hite-dialog
  >
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.multi-meta-dialog {
  .dialog-wrapper {
    padding: 8px 16px;
  }
}

.dialog-form {
  padding-left: 0;
  padding-top: 10px;
}
</style>
