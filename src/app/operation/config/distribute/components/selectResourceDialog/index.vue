<template>
  <hite-dialog
    class="common-dialog"
    :visible="visible"
    title="资源"
    width="65%"
    top="13vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <div class="dialog-table">
        <hite-main-table
          v-if="this.config.columns.length > 0"
          v-model="config"
          ref="resourceTableInDialog"
          :ifShowSplitLine="false"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-form class="resource-form" inline>
              <hite-form-item label="资源类型" key="metaClass">
                <resource-meta
                  v-model="metaClass"
                  :clearable="false"
                  childFilter="switch"
                  onlyShowLeafNode
                  @change="handleResourceMetaChange"
                  @after-filtered-tree="afterFilteredTree"
                ></resource-meta>
              </hite-form-item>
            </hite-form>
          </template>
        </hite-main-table>
      </div>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="confirmBtnLoading" @click="confirmSelect"
        >确定</hite-button
      >
    </span>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-table {
  min-height: 138px;
}
.resource-form {
  margin-left: 20px;
  .el-form-item {
    margin-bottom: 0;
    &:last-child {
      padding-right: 0 !important;
    }
  }
}
</style>
