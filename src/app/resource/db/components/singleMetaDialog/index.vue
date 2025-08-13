<template>
  <hite-dialog
    :title="'修改类型'"
    :visible="visible"
    width="700px"
    height="50%"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        label-width="80px"
        :model="form"
        :rules="rules"
        ref="form"
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="9">
            <hite-form-item label="资源名称" prop="label">
              <hite-input v-model="form.label"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="9">
            <hite-form-item label="转换类型" prop="metaClass">
              <resource-meta
                v-model="form.metaClass"
                :childFilter="childFilter"
                :ignore="ignore"
                first
                only-show-leaf-node
              ></resource-meta>
            </hite-form-item>
          </hite-col>
          <hite-col :span="6">
            <hite-form-item label="关联链路">
              <div class="display-text">{{ links.length }}</div>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmLoading" @click="confirm">确认</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.display-text {
  line-height: 32px;
  color: var(--basic-font-color);
}

::v-deep {
  .hite-form .el-form-item {
    padding-right: 20px !important;
  }
}
</style>
