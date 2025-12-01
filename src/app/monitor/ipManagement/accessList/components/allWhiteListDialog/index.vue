<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="900px"
    top="15vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-main-table
        ref="table"
        v-model="tableConfig"
        :page="page"
        :is-show-search-mode="false"
        :if-show-split-line="false"
        @load="loadPage"
      >
        <template #headers>
          <hite-button
            key="add"
            type="primary"
            permission="monitor:accessList:config"
            @click="openAddDialog"
            >新增</hite-button
          >
          <hite-button
            key="remove"
            type="primary"
            permission="monitor:accessList:config"
            @click="batchDel"
            >移出</hite-button
          ></template
        >
        <template v-slot:row="data"> </template>
      </hite-main-table>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">关闭</hite-button>
    </div>
    <all-white-add-dialog
      v-if="addDialogConfig.visible"
      :visible="addDialogConfig.visible"
      @close="closeAddDialog"
      @add-success="addSuccess"
    />
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 8px;
}

::v-deep {
  .main-table-container .btn-group .input-with-select {
    width: 300px;
  }
}

.btns {
  height: 32px;
  margin-left: 0;
}
</style>
