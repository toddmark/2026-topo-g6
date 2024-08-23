<template>
  <hite-dialog
    class="common-dialog"
    title="复制设备管控规则"
    :visible="value"
    width="800px"
    @close="close"
  >
    <hite-form
      :model="form"
      :rules="rules"
      label-position="right"
      label-width="100px"
      ref="form"
      class="dialog-form"
    >
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="规则名称" prop="name">
            <hite-input
              v-model="form.name"
              placeholder="请输入"
              maxlength="50"
            ></hite-input>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="资源类型" prop="resourceClass">
            <meta-resource
              v-model="form.resourceClass"
              root="switch"
            ></meta-resource>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="sysOidPre" prop="sysOidPre">
            <hite-input
              v-model="form.sysOidPre"
              placeholder="请输入"
              maxlength="50"
            ></hite-input>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="swVersionPre" prop="swVersionPre">
            <hite-input
              v-model="form.swVersionPre"
              placeholder="请输入"
              maxlength="50"
            ></hite-input>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row> </hite-row>
    </hite-form>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
