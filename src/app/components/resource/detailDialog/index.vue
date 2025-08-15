<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="1200px"
    top="5vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <resource-view v-if="mode === 'readonly'" :propMeta="meta" :propId="id" />
      <resource-edit
        v-else-if="mode === 'edit'"
        ref="resourceEdit"
        :propMeta="meta"
        :propId="id"
      />
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">关闭</hite-button>
      <hite-button @click="edit" v-if="mode === 'readonly'" key="edit">
        编辑
      </hite-button>
      <hite-button @click="save" v-if="mode === 'edit'" key="save">
        保存
      </hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .el-tabs__content {
    max-height: 700px;
    overflow: auto;
  }
}
</style>
