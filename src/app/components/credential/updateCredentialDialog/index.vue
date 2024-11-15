<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="1000px"
    height="80%"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <template v-if="protocol">
        <component
          :is="protocol"
          :form="form"
          :ifAddMode="ifAddMode"
          :ifEditMode="ifEditMode"
          :resourceMetaRoot="resourceMetaRoot"
          :key="protocol"
          ref="protocol"
          @protocol-change="handleProtocolChange"
        ></component>
      </template>
      <template v-else>
        <placeholder
          :form="form"
          :ifAddMode="ifAddMode"
          :ifEditMode="ifEditMode"
          :resourceMetaRoot="resourceMetaRoot"
          @protocol-change="handleProtocolChange"
          key="placeholder"
          ref="protocol"
        ></placeholder>
      </template>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button key="close" type="default" @click="close">取消</hite-button>
      <hite-button key="save" :loading="saving" @click="save">保存</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px;
  ::v-deep {
    .el-collapse-item__content .content {
      padding-top: 15px;
      overflow: hidden;
    }
  }
}
</style>
