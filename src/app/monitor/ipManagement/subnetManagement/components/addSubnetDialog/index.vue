<template>
  <hite-dialog
    class="common-dialog add-subnet-dialog"
    :visible="visible"
    title="新增子网"
    width="820px"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="dialogLoading">
      <form-body
        v-if="form"
        v-model="object"
        :form="form"
        :mode="mode"
        ref="form"
      ></form-body>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="dialogLoading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px 16px 11px;
}
::v-deep {
  .el-collapse-item__header {
    display: none;
  }
  .hite-collapse {
    .el-collapse-item__wrap {
      border: none;
    }
    .el-collapse-item {
      border: none;
    }
  }
}
</style>
