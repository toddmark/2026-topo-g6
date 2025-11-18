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
      label-width="100px"
    >
      <hite-form-item :label="`${title}名称`" prop="fileName">
        <el-input
          v-model="form.fileName"
          class="addnode-input"
          maxlength="16"
        />
      </hite-form-item>
      <hite-form-item v-if="ope === '创建'" label="文件夹">
        <el-cascader
          :props="{ checkStrictly: true, expandTrigger: 'hover' }"
          class="tree-select"
          @change="treeCheck"
          :options="treeDataState"
          clearable
        ></el-cascader>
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
  props: {
    treeData: {},
  },

  data() {
    return {
      dialogVisible: false,
      title: "",
      form: {
        fileName: "",
        treeCheck: "",
      },
      rules: {
        fileName: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      isEdit: false,
      currentNodeData: null,
      confirmFn: [],
      ope: null,
      autoCloseAfterConfirm: true, // 确认后是否自动关闭弹层
    };
  },

  mounted() {},

  computed: {
    treeDataState() {
      const getNotLeaf = (tree, arr) => {
        tree.forEach((item) => {
          if (!item.isLeaf) {
            if (item.children && item.children.length > 0) {
              item.children = getNotLeaf(item.children, []);
            }
            const { id, isLeaf } = item;
            item.value = `${item.id}-${item.isLeaf}`;
            if (item.flag === "1") {
              /// 非系统目录
              arr.push(item);
            }
          }
        });
        return arr;
      };

      const result = getNotLeaf(JSON.parse(JSON.stringify(this.treeData)), []);

      function recombineTree(data) {
        for (let i = 0; i < data.length; i++) {
          if (data[i].children && data[i].children.length === 0) {
            delete data[i].children;
          } else if (data[i].children && data[i].children.length > 0) {
            recombineTree(data[i].children);
          }
        }
      }

      recombineTree(result);

      return result;
    },
  },

  methods: {
    handleClose() {
      this.toggleVisible();
    },
    // !这里把弹层的控制与数据处理混在一起，需要注意只处理 dialogVisible 的情况
    toggleVisible(type, data, isEdit = false, confirmFn, ope = null,autoCloseAfterConfirm = true) {
      this.dialogVisible = !this.dialogVisible;
      this.confirmFn = confirmFn;
      this.autoCloseAfterConfirm = autoCloseAfterConfirm;
      if (this.dialogVisible === false) {
        this.$refs["form"].$refs.elForm.resetFields;
        this.form = {
          fileName: "",
          treeCheck: "",
        };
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
      this.$refs["form"].validate((valid) => {
        if (valid) {
          if (this.confirmFn) {
            this.confirmFn(this.form.fileName, this.form);
          } else {
            this.$emit(
              "createTreeNode",
              { ...this.currentNodeData, label: this.form.fileName },
              this.title,
              this.isEdit
            );
          }
          // // 确认后是否自动关闭弹层，默认是
          // if (this.autoCloseAfterConfirm) {
          //   if (this.dialogVisible === true) {
          //     this.toggleVisible();
          //   }
          // }
        }
      });
    },

    treeCheck(val) {
      if (val.length > 0) {
        this.form.treeCheck = val.at(-1).split("-")?.[0];
      } else {
        this.form.treeCheck = "";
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
.tree-select {
  width: 300px;
}
</style>
