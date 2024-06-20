<template>
  <hite-dialog
    class="common-dialog identify-links-dialog"
    :visible.sync="dialog.visible"
    :title="dialog.title"
    width="1300px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="dialog.loading">
      <div class="btns">
        <hite-button :loading="btnLoading.update" @click="batchUpdate"
          >更新链路</hite-button
        >
      </div>
      <div class="dialog-table">
        <hite-static-table
          ref="table"
          :config="tableConfig"
          :value="page"
          @selectionChange="selectionChange"
        >
          <template v-slot:row="scope">
            <span v-if="scope.column.name == '_type'">
              <span v-if="scope.row._type == 'insert'" style="color: #52bc47"
                >新增</span
              >
              <span
                v-else-if="scope.row._type == 'update'"
                style="color: #f2ae00"
                >更新</span
              >
              <span
                style="color: #f84040"
                v-else-if="scope.row._type == 'delete'"
                >删除</span
              >
              <span v-else>--</span>
            </span>
          </template>
        </hite-static-table>
      </div>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding-bottom: 16px;
  .btns {
    padding: 8px 16px 0;
  }
}

.identify-links-dialog {
  ::v-deep {
    .el-dialog__body {
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
      .dialog-table {
        padding: 8px 16px 0;
      }
    }
  }
}
</style>
