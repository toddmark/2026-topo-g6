<template>
  <hite-dialog
    :title="`${ope || (isEdit ? '编辑' : '新建')}${title}`"
    :visible.sync="dialogVisible"
    width="40%"
    :before-close="handleClose"
    @close="dialogVisible = false"
  >
    <hite-form
      @submit.native.prevent
      inline
      class="form"
      :rules="rules"
      ref="form"
      :model="form"
    >
      <hite-form-item :label="`${title}名称`" prop="fileName">
        <el-input
          v-model="form.fileName"
          class="addnode-input"
          maxlength="16"
        />
      </hite-form-item>
    </hite-form>
    <span slot="footer" class="dialog-footer">
      <hite-button type="default" @click="dialogVisible = false"
        >取消</hite-button
      >
      <hite-button @click="confirm">确定</hite-button>
    </span>
  </hite-dialog>
</template>

<script>
export default {
  name: "HportalAddTreeNode",

  data() {
    return {
      dialogVisible: false,
      title: "",
      form: {
        fileName: "",
      },
      rules: {
        fileName: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      isEdit: false,
      currentNodeData: null,
      confirmFn: [],
      ope: null,
    };
  },

  mounted() {},

  methods: {
    handleClose() {
      this.toggleVisible();
    },
    // !这里把弹层的控制与数据处理混在一起，需要注意只处理 dialogVisible 的情况
    toggleVisible(type, data, isEdit = false, confirmFn, ope = null) {
      this.dialogVisible = !this.dialogVisible;
      this.confirmFn = confirmFn;
      if (this.dialogVisible === false) {
        this.$refs["form"].$refs.elForm.resetFields;
      } else {
        this.form.fileName = "";
        this.title = type;
        this.isEdit = isEdit;
        this.ope = ope;
      }
      if (data) {
        this.currentNodeData = data;
        if (isEdit) {
          this.form.fileName = data.label;
        }
      } else {
        this.currentNodeData = null;
      }
    },
    confirm() {
      if (this.confirmFn) {
        this.confirmFn(this.form.fileName);
        this.toggleVisible();
      } else {
        this.$refs["form"].validate((valid) => {
          if (valid) {
            this.$emit(
              "createTreeNode",
              { ...this.currentNodeData, label: this.form.fileName },
              this.title,
              this.isEdit
            );
            this.toggleVisible();
          }
        });
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.form {
  padding-top: 10px;
  text-align: center;
}
.addnode-input {
  width: 300px;
}
</style>
