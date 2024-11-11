<template>
  <hite-dialog
    title="考核评分配置"
    :visible.sync="visible"
    :append-to-body="false"
    width="60%"
    top="10vh"
    @close="closeDialog"
  >
    <hite-form
      :model="form"
      label-position="right"
      label-width="200px"
      ref="form"
      class="widescreen-form"
      v-loading="loading"
    >
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="拓扑(第三张)" prop="period">
            <el-cascader
              v-model="form.topo3"
              :options="treeData"
              @change="treeCheck('topo3')"
            ></el-cascader>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="拓扑(第四张)" prop="period">
            <el-cascader
              v-model="form.topo4"
              :options="treeData"
              @change="treeCheck('topo4')"
            ></el-cascader>
          </hite-form-item>
        </hite-col>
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
  watch: {
    visible(newVal) {
      if (newVal) {
        this.getCategoryTree();
      } else {
        this.$emit("autoPlay");
      }
    },
  },

  data() {
    return {
      visible: false,
      form: {
        topo3: "",
        topo4: "",
      },

      loading: false,
      treeData: [],
    };
  },

  mounted() {},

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
      if (this.form.topo3) {
        settingService
          .set("zjm_widescreen_topo3", this.getTopoId(this.form.topo3[0]))
          .then((res) => {
            console.log("res");
          });
      }
      if (this.form.topo4) {
        settingService
          .set("zjm_widescreen_topo4", this.getTopoId(this.form.topo4[0]))
          .then((res) => {
            console.log("res");
          });
      }
    },
    getTopoId(string) {
      if (typeof string === "string") {
        return parseInt(string.split("-")[0]);
      }
      return "";
    },
    closeDialog() {
      this.visible = false;
    },
    treeCheck(val) {
      window.localStorage.setItem(val, parseInt(this.form[val][0]));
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
