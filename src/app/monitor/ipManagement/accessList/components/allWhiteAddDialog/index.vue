<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="500px"
    top="20vh"
    @close="close"
  >
    <div class="dialog-wrapper">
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
            <hite-form-item label="IP" prop="ip">
              <hite-ip-range
                v-model="form.ips"
                multiple
                default-mode="ip"
                :modes="['ip']"
              ></hite-ip-range>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="save">确认</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 11px 0 25px;
  max-height: 500px;
  overflow: auto;
}

.dialog-form {
  padding: 20px 50px 10px 24px;
}

::v-deep .hite-form .el-form-item {
  padding-right: 20px !important;
}
</style>
