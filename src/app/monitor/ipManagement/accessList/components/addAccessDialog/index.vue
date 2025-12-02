<template>
  <hite-dialog :title="title" :visible="visible" width="420px" top="25vh" @close="close">
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="65px"
        ref="form"
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="IP范围" prop="ipRange">
              <hite-ip-range
                v-model="form.ipRange"
                :modes="['subnet', 'range']"
              ></hite-ip-range>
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
      <hite-button :loading="cfmBtnLoading" @click="save">保存</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 11px 0 25px;
}

::v-deep .hite-form .el-form-item {
  padding-right: 20px !important;
}
</style>
