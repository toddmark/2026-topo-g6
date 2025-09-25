<template>
  <hite-dialog
    class="common-dialog ip-allocate-dialog"
    :visible="visible"
    :title="title"
    width="1000px"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="120px"
        ref="form"
        class="content-form"
      >
        <hite-row :span="24" :gutter="20" style="margin-right: 25px">
          <hite-col :span="12">
            <hite-form-item
              label="业务分类"
              prop="bizBusiness"
              key="bizBusiness"
            >
              <hite-select
                v-model="form.bizBusiness"
                enum="bussiness_type"
                clearable
              ></hite-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item
              label="设备名称"
              prop="bizLabel"
              key="bizLabel"
            >
              <hite-input v-model="form.bizLabel"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item
              label="使用部门"
              prop="bizDepartment"
              key="bizDepartment"
            >
              <hite-organization
                v-model="form.bizDepartment"
                clearable
              ></hite-organization>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item
              label="设备类型"
              prop="bizType"
              key="bizType"
            >
              <hite-input v-model="form.bizType"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="使用人" prop="bizUser" key="bizUser">
              <hite-input v-model="form.bizUser"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item
              label="设备地理位置"
              prop="bizLocation"
              key="bizLocation"
            >
              <hite-input v-model="form.bizLocation"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24">
            <hite-form-item label="备注" prop="bizComment" key="bizComment">
              <hite-input
                v-model="form.bizComment"
                type="textarea"
                :autosize="{ minRows: 2, maxRows: 3 }"
              ></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px 16px 11px;
}
</style>
