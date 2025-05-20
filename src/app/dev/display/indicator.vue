<template>
  <div class="container resource-health-settings-container" v-loading="loading">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键字查询"
            v-model="filterText"
            class="search-input"
          >
            <div class="search-suffix" slot="suffix">
              <i
                class="iconfont"
                style="
                  width: 14px;
                  height: 14px;
                  opacity: 0.6;
                  filter: alpha(opacity=60);
                "
                :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'"
                >&#xe683;</i
              >
            </div>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree
            class="filter-tree"
            :data="treeData"
            :highlight-current="true"
            :expand-on-click-node="false"
            node-key="name"
            default-expand-all
            :filter-node-method="
              (value, data, node) =>
                this.$filterNode(value, data, node, 'label')
            "
            @node-click="nodeClick"
            ref="tree"
          >
          </hite-tree>
        </div>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <section class="main-collapse-wrapper">
          <div class="btns-wrapper">
            <hite-button
              class="save-btn"
              @click="saveSettings"
              :disabled="!unsave"
              >保存</hite-button
            >
            <hite-radio-group
              v-if="!isTopType"
              v-model="settings.customEffect"
              :options="customEffectOptions"
              @change="customEffectChange"
            />
          </div>

          <section class="main-content main-table-container">
            <div class="btn-group">
              <hite-radio-group
                v-model="type"
                size="medium"
                @change="typeChange"
              >
                <el-radio-button label="0">TIPS</el-radio-button>
                <el-radio-button
                  v-if="['PhysicalLink'].indexOf(this.currentTypeName) === -1"
                  label="1"
                  >光圈设置</el-radio-button
                >
                <el-radio-button
                  v-if="['PhysicalLink'].indexOf(this.currentTypeName) === -1"
                  label="2"
                  >工具管理</el-radio-button
                >
              </hite-radio-group>
            </div>

            <hite-collapse>
              <hite-collapse-item
                title="参数设置"
                name="1"
                class="custom-collapse"
              >
                <hite-static-table
                  :key="settings.customEffect.toString()"
                  ref="configTable"
                  :config="columnConfig"
                  :value="configTable"
                  @onManualSelectChange="selectRow"
                  @onManualSelectAllChange="selectAll"
                >
                  <template v-slot:row="data">
                    <hite-select
                      v-if="data.column.name == 'toolType'"
                      v-model="data.row.type"
                      :options="[
                        { label: '操作工具', value: 'tool' },
                        { label: '其他', value: 'others' },
                      ]"
                    ></hite-select>
                  </template>
                </hite-static-table>
              </hite-collapse-item>
            </hite-collapse>
          </section>
        </section>
      </div>
    </left-right-template>
  </div>
</template>

<script>
import metaService from "@/api/cmdb/metaService";
import displayService from "@/api/display/indicator";
import toolService from "@/api/operation/toolService";

export default {
  name: "HportalIndicator",

  created() {
    metaService.getResourceTree().then((res) => {
      if (res.status === 200) {
        this.treeData = res.data.children.filter(
          (node) => !["Subnet"].includes(node.name)
        );
        this.loadSettings(this.treeData[0].name).then(() => {
          this.$nextTick(() => {
            this.$watchPropsChange(["settings"]);
          });
        });
      } else {
        this.$errorTip(res.message);
      }
    });
  },

  computed: {
    isTopType() {
      return [
        "network",
        "host",
        "terminal",
        "Link",
        "Subnet",
        "device",
      ].includes(this.currentTypeName);
    },
  },

  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },

  data() {
    return {
      loading: false,
      treeData: [],
      filterText: "",
      type: "0",
      columnConfig: {
        selectMode: "multi",
        selectable: () => {
          return this.settings.customEffect; //&& !this.isTopType;
        },
        isSelect: (row) => {
          return row.selected;
        },
        columns: [
          {
            name: "columnLabel",
            label: "指标",
            sortable: false,
          },
        ],
      },
      configTable: [],
      settings: {
        customEffect: false,
      },
      currentTypeName: "",
      customEffectOptions: [
        { value: false, label: "继承父级定义" },
        { value: true, label: "自定义" },
      ],
    };
  },

  mounted() {},

  methods: {
    nodeClick(data) {
      if (this.unsave) {
        this.$hiteConfirm("有数据未保存，要继续吗?", "提示", {
          confirmButtonText: "继续",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.loadSettings(data.name);
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentTypeName);
            });
          });
      } else if (data.name !== this.currentTypeName) {
        this.type = "0";
        this.loadSettings(data.name);
      }
    },

    loadSettings(name) {
      this.loading = true;
      this.currentTypeName = name;
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(name);
      });
      const successFn = (res) => {
        if (res.status === 200) {
          this.settings = res.data;
          this.configTable = this.settings.customEffect
            ? this.settings.customConfig
            : this.settings.extendConfig;
          this.$nextTick(() => {
            this.loading = false;
            this.unsave = false;
          });
          if (this.settings.extendConfig.length === 0) {
            this.customEffectOptions = [{ value: true, label: "自定义" }];
          } else {
            this.customEffectOptions = [
              { value: false, label: "继承父级定义" },
              { value: true, label: "自定义" },
            ];
          }
          // if (this.type === "2") {
          //   this.configTable = this.configTable.filter(
          //     (item) => !["downLinkNode", "resourceRefresh", "deviceLink"].includes(item.columnValue)
          //   );
          // }
        } else {
          this.loading = false;
          this.$errorTip(res.message);
        }
      };
      if (this.type === "2") {
        return toolService.getConfig(name).then((res) => {
          successFn(res);
        });
      } else {
        return displayService.getConfig(name, this.type).then((settingsRes) => {
          successFn(settingsRes);
        });
      }
    },

    saveSettings() {
      this.settings.metaClass = this.currentTypeName;
      if (this.settings.customEffect) {
        if (this.settings.customConfig.length === 0) {
          this.settings.customConfig = this.settings.extendConfig;
        } else {
          this.settings.customConfig = this.configTable;
        }
      } else {
        this.settings.customConfig = [];
      }
      const successFn = (res) => {
        if (res.status === 200) {
          this.$message({
            message: "保存成功",
            type: "success",
          });
          this.loadSettings(this.currentTypeName);
          this.$nextTick(() => {
            this.unsave = false;
          });
        } else {
          this.$errorTip(res.message);
        }
      };
      if (this.type === "2") {
        toolService.updateConfig(this.settings).then((res) => {
          successFn(res);
        });
      } else {
        displayService.updateConfig(this.settings, this.type).then((res) => {
          successFn(res);
        });
      }
    },

    customEffectChange(val) {
      if (val) {
        this.configTable = this.settings.customConfig;
        if (this.settings.customConfig.length === 0) {
          this.configTable = this.settings.extendConfig;
        }
      } else {
        this.configTable = this.settings.extendConfig;
      }
    },

    typeChange(val) {
      this.type = val;
      if (val === "2") {
        this.columnConfig.columns = [
          {
            name: "columnLabel",
            label: "指标",
            sortable: false,
          },
          {
            name: "toolType",
            label: "类型",
            type: "template",
            sortable: false,
          },
        ];
      } else {
        this.columnConfig.columns = [
          {
            name: "columnLabel",
            label: "指标",
            sortable: false,
          },
        ];
      }
      this.loadSettings(this.currentTypeName);
    },

    selectRow(selection, row) {
      this.unsave = true;
      this.configTable = this.configTable.map((item) => {
        if (item.columnValue === row.columnValue) {
          item.selected = !row.selected;
        }
        return item;
      });
    },

    selectAll(selection) {
      this.configTable = this.configTable.map((item) => {
        item.selected = selection.length > 0;
        return item;
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.custom-collapse {
  ::v-deep .el-collapse-item__wrap .el-collapse-item__content {
    padding-bottom: 0;
  }
}
.save-btn {
  margin-right: 10px;
}
</style>
