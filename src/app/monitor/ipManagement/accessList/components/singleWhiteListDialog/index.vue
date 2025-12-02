<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="560px"
    top="15vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <div class="form-container">
        <hite-form ref="form" :model="form" inline @submit.native.prevent>
          <hite-form-item label="" prop="keywords">
            <hite-input
              class="keywords-input"
              v-model="form.keywords"
              placeholder="关键字查询"
              @keyup.enter.native="search"
            >
              <div class="search-suffix" slot="suffix" @click="search">
                <i
                  class="iconfont"
                  :style="
                    $$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'
                  "
                  >&#xe683;</i
                >
              </div></hite-input
            >
          </hite-form-item>
          <hite-form-item>
            <hite-button
              class="btns"
              key="add"
              type="primary"
              permission="monitor:accessList:config"
              @click="openAddDialog"
              >新增</hite-button
            >
            <hite-button
              class="btns"
              key="remove"
              type="primary"
              permission="monitor:accessList:config"
              @click="batchDel"
              >移出</hite-button
            >
          </hite-form-item>
        </hite-form>
      </div>
      <hite-main-table
        ref="table"
        v-model="tableConfig"
        :page="page"
        :searchBar="false"
        :immediate="false"
        :sortable="true"
        @load="loadPage"
      >
      </hite-main-table>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">关闭</hite-button>
    </div>
    <single-white-add-dialog
      v-if="addDialogConfig.visible"
      :visible="addDialogConfig.visible"
      :data="data"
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

.keywords-input {
  width: 300px;
  .search-suffix {
    cursor: pointer;
    .iconfont {
      width: 14px;
      height: 14px;
      opacity: 0.6;
      filter: alpha(opacity=60);
    }
  }
}

.btns {
  height: 32px;
  margin-left: 0;
}

::v-deep {
  .hite-form {
    .el-form-item {
      padding-right: 0 !important;
      margin-right: 0;
      margin-bottom: 8px;
    }
  }

  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .headerRowClassName
    th {
    &:nth-child(1) {
      border-right: 1px solid var(--header-row-class-name-border-color);
    }
  }
}
</style>
