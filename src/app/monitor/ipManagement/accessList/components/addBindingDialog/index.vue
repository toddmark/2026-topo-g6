<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="800px"
    top="15vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <div class="form-container">
        <hite-form ref="form" :model="form" inline @submit.native.prevent>
          <hite-form-item label="IP地址" prop="keywords">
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
              @click="batchBinding"
              >绑定</hite-button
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
        @load="loadPage"
      >
      </hite-main-table>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">关闭</hite-button>
    </div>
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
}

::v-deep {
  .hite-form {
    .el-form-item {
      padding-right: 0 !important;
      margin-right: 0;
      margin-bottom: 8px;
    }
  }
}
</style>
