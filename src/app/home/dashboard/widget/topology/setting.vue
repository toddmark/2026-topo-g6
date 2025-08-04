<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="88px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <setting :form="form"/>
            <hite-collapse-item title="配置信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="拓扑图" prop="treeCheck">
                      <el-cascader
                        popper-class="topology-cascader"
                        v-model="form.treeCheck"
                        @change="treeCheck"
                        :options="treeData"
                      >
                        <template slot-scope="{ data }">
                          <div
                            class="topology-cascader-item"
                            :title="data.label"
                          >
                            {{ data.label }}
                          </div>
                        </template>
                      </el-cascader>
                    </hite-form-item>
                    <!-- <el-tree
                      ref="topoTree"
                      :check-strictly="true"
                      show-checkbox
                      :data=""
                      node-key="treeId"
                      @check="treeCheck"
                      :default-checked-keys="form.treeCheck"
                    ></el-tree> -->
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script>
import widgetService from "@/api/home/widget/widgetService.js";
import { getCategoryTree } from "@/api/topology";
import Setting from "@/app/home/components/setting/index.vue"

export default {
  name: "HportalDialog",
  components: {
    Setting
  },
  props: {
    data: {
      type: Object,
    },
    dashboardType: {
      type: String,
    },
    previewId: {
      type: Number,
    },
  },

  data() {
    return {
      id: null,
      localData: JSON.parse(JSON.stringify(this.data || {})),
      root: "",
      form: {
        id: 0,
        name: "port_panel",
        label: "",
        showLabel: "1",
        frequency: -1,
        treeCheck: "",
      },
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        treeCheck: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      page: [],
      resourceClass: "network",
      treeData: [],
    };
  },

  created() {
    if (this.previewId) {
      this.localData.config = {};
      this.localData.config.id = this.previewId;
    }
    this.getData();
  },

  watch: {
    data(val) {
      this.localData = JSON.parse(JSON.stringify(this.data));
      this.getData();
    },
  },

  mounted() {
    this.getCategoryTree();
  },

  methods: {
    getData() {
      if (this.localData.config?.hasSetting) {
        this.form.id = this.localData.config.id;
        this.form.label = this.localData.label;
        this.form.showLabel = this.localData.showLabel;
        this.form.frequency = this.localData.frequency;
        this.form.resourceId = this.localData.config.resourceId;
        this.form.treeCheck = this.localData.config.treeCheck;
      } else {
        this.form.id = this.localData.config.id;
        this.form.label = this.localData.label;
      }
    },
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          callback(this.form);
        } else {
          callback(null);
        }
      });
    },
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

    treeCheck(val) {
      // this.$refs.topoTree.setCheckedNodes([data]);
      this.form.treeCheck = val;
    },

    hasSubnetAuth() {
      return this.$store.getters.roles.includes("subnetTopology");
    },
  },
};
</script>

<style lang="scss">
.topology-cascader {
  .topology-cascader-item {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 170px;
  }

  .el-cascader-panel .el-cascader-menu .el-cascader-node {
    width: unset;
  }
}
</style>
