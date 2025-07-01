<template>
  <hite-dialog
    class="common-dialog instance-dialog"
    :title="title"
    :visible="visible"
    width="1400px"
    top="11vh"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <hite-main-table
        ref="table"
        :page="page"
        :config="tableConfig"
        @load="loadPage"
      >
        <template #headers>
          <hite-button key="batchReset" @click="batchReset"
            >重置阈值</hite-button
          >
          <hite-tip
            >重置阈值：将选中的光模块阈值重置为光模块库中对应型号的阈值</hite-tip
          >
        </template>
        <template v-slot:row="scope">
          <hite-progress
            v-if="scope.column.name === 'value'"
            :stroke-width="22"
            :percentage="scope.row[scope.column.name]"
          ></hite-progress>
        </template>
      </hite-main-table>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.instance-dialog {
  ::v-deep {
    .el-dialog__title {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      padding-right: 10px;
    }
  }
}

.dialog-content {
  height: 650px;
  padding: 16px;
}
</style>
