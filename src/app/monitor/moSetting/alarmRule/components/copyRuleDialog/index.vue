<template>
  <hite-dialog :title="title" :visible="visible" width="500px" @close="close">
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        :model="form"
        :rules="rules"
        label-position="left"
        label-width="128px"
        ref="form"
        class="dialog-form"
      >
        <hite-row>
          <hite-form-item label="资源类型" prop="resourceClass">
            <meta-resource
              v-model="form.resourceClass"
              :root="__getMetaClass(configResourceClass).parent || 'Resource'"
            ></meta-resource>
          </hite-form-item>
        </hite-row>
      </hite-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="loading" @click="confirm">保存</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped></style>
