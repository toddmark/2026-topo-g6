<template>
  <el-dialog
    :title="`${isEdit ? '编辑' : '新建'}${title}`"
    :visible.sync="dialogVisible"
    width="30%"
    :before-close="handleClose"
  >
    <el-form
      @submit.native.prevent
      inline
      class="form"
      :rules="rules"
      ref="form"
      :model="form"
    >
      <el-form-item :label="`${title}名称`" prop="fileName">
        <el-input v-model="form.fileName" />
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="confirm">确定</el-button>
    </span>
  </el-dialog>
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
        fileName: [{ required: true, message: "请输入名称", trigger: "blur" }],
      },
      isEdit: false,
      currentNodeData: null,
    };
  },

  mounted() {},

  methods: {
    handleClose() {},
    toggleVisible(type, data) {
      this.title = type;
      this.dialogVisible = !this.dialogVisible;
      if (this.dialogVisible === false) {
        this.$refs["form"].resetFields();
      }
      this.isEdit = data ? true : false;
      if(data) {
        this.currentNodeData = data;
      }
      if (this.isEdit) {
        this.form.fileName = data.label;
      }
    },
    confirm() {
      console.log('curnod',this.currentNodeData);
      this.$refs["form"].validate((valid) => {
        if (valid) {
          this.$emit("createTreeNode", this.form.fileName, this.title, this.isEdit);
          this.toggleVisible();
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.form {
  padding-top: 10px;
  text-align: center;
}
</style>
