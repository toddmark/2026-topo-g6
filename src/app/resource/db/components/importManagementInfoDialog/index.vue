<template>
  <hite-dialog
    class="common-dialog resource-dialog"
    :visible="value"
    title="导入管理信息"
    width="1100px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <div class="btns-wrapper">
        <hite-button
          key="exportResource"
          :loading="exportResourceLoading"
          @click="exportResource"
          >下载</hite-button
        >
        <upload-excel
          class="import-btn"
          key="importResourceExcel"
          :onSuccess="importSuccess"
        >
          <hite-button :loading="importResourceLoading" key="importResource"
            >上传</hite-button
          >
        </upload-excel>
      </div>
      <hite-static-table
        :config="tableConfig"
        :value="list"
      ></hite-static-table>
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </span></hite-dialog
  >
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.resource-dialog {
  .dialog-wrapper {
    padding: 8px 16px;
  }
}

.import-btn {
    float: left;
    margin-left: 4px;
  }

::v-deep {
  .el-table__row-line-through {
    text-decoration: line-through;
  }
}
</style>
