<template>
  <hite-dialog title="拓扑图设置" :visible.sync="visible" :append-to-body="false" width="60%" top="10vh"
    @close="closeDialog">
    <hite-form :model="form" label-position="right" label-width="200px" ref="form" class="widescreen-form"
      v-loading="loading">
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="第二张拓扑" prop="period">
            <el-cascader v-model="form.topo1.id" :options="treeData"></el-cascader>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="标题" prop="period">
            <hite-input v-model="form.topo1.label" />
          </hite-form-item>
        </hite-col>
        <!-- <hite-col :span="12">
          <hite-form-item label="第三张拓扑" prop="period">
            <el-cascader v-model="form.topo2.id" :options="treeData"></el-cascader>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="标题" prop="period">
            <hite-input v-model="form.topo2.label" />
          </hite-form-item>
        </hite-col> -->
      </hite-row>
    </hite-form>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="closeDialog">取消</hite-button>
      <hite-button @click="confirmDialog">确认</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import settingService from "@/api/monitor/settingService.js";
import { getCategoryTree } from "@/api/topology";

export default {
  name: "HportalTopoConfig",
  props: {
    widescreenConfig: Object,
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.getCategoryTree();
        this.$emit("stopPlay", { configShow: true });
      } else {
        this.$emit("autoPlay", { configShow: false });
      }
    },
    widescreenConfig(newVal) {
      if (newVal) {
        this.form.topo1.id = newVal.topo1?.id;
        this.form.topo1.label = newVal.topo1?.label;
        this.form.topo2.id = newVal.topo2?.id;
        this.form.topo2.label = newVal.topo2?.label;
      }
    },
  },

  data() {
    return {
      visible: false,
      form: {
        topo1: { id: "", label: "" },
        topo2: { id: "", label: "" },
      },

      loading: false,
      treeData: [],
    };
  },

  mounted() { },

  methods: {
    getCategoryTree() {
      getCategoryTree().then((res) => {
        if (res.data.length > 0) {
          const resortTree = (branch, parentId) => {
            branch.forEach((item, index) => {
              if (item.children && item.children.length > 0) {
                resortTree(item.children, item.id);
              }
              const { id, isLeaf } = item;
              item.value = `${item.id}-${item.isLeaf}`;
              // 相等或者不是拓扑图，均不可选择
              item.disabled = !isLeaf && item.children.length === 0;
            });
          };

          res.data.map((item, index) => {
            if (item.name === "subnet") {
              if (!this.hasSubnetAuth()) {
                // 踢掉没有权限的
                res.data.splice(index, 1);
              }
            }
          });
          resortTree(res.data, 0);

          this.treeData = res.data;

          function recombineTree(data) {
            for (let i = 0; i < data.length; i++) {
              if (data[i].children && data[i].children.length === 0) {
                delete data[i].children;
              } else if (data[i].children && data[i].children.length > 0) {
                recombineTree(data[i].children);
              }
            }
          }

          recombineTree(this.treeData);
        }
      });
    },
    hasSubnetAuth() {
      return this.$store.getters.roles.includes("subnetTopology");
    },
    confirmDialog() {
      this.closeDialog();
      if (this.form) {
        settingService
          .set("liuzhuangmeikuang_widescreen_config", JSON.stringify(this.form))
          .then((res) => {
            window.location.reload();
          });
      }
    },
    closeDialog() {
      this.visible = false;
    },
  },
};
</script>
<style lang="scss" scoped>
.widescreen-form {
  padding-top: 15px;

  .time {
    display: flex;
    justify-content: flex-start;
    align-items: center;

    .time-picker {
      flex: 1;
    }

    ::v-deep {
      .el-input__prefix {
        line-height: 32px;
      }
    }

    .separator {
      color: var(--basic-font-color);
      padding-left: 2px;
      padding-right: 2px;
    }
  }
}
</style>
