<template>
  <hite-dialog :visible="visible" :title="title" width="500px" @close="close">
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="75px"
        ref="form"
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="name" prop="name">
              <hite-input v-model="form.name" />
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
      <hite-button :loading="cfmBtnLoading" @click="editDashboard"
        >保存</hite-button
      >
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
</style>
