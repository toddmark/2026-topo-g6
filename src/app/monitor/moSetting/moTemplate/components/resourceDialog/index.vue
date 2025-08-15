<template>
  <hite-dialog
    title="关联资源"
    class="resource-dialog"
    :visible.sync="show"
    width="1300px"
    height="70%"
    top="9vh"
    :append-to-body="false"
    showClose
    @close="closeSetting"
  >
    <div class="dialog-wrapper" v-if="show">
      <div class="dialog-tabs">
        <el-tabs
          type="card"
          class="value-table"
          v-model="current"
          tab-position="top"
        >
          <el-tab-pane :label="'已命中(' + hits + ')'" name="hits">
            <hite-main-table
              ref="table"
              v-if="current == 'hits'"
              v-model="pageModel"
              :page="page"
              @load="loadHits"
              @selectionChange="selectionChange"
            >
              <template #headers>
                <hite-select
                  v-model="x"
                  :options="ops"
                  filterable
                  placeholder="请选择"
                  :disabled="selectNum <= 0"
                  @change="batchSetTemplate"
                  style="width: 280px"
                ></hite-select>
              </template>
              <template v-slot:row="scope">
                <div v-if="scope.column.name == 'monitorTemplate'">
                  <span>{{ getTemplateLabel(scope.row.monitorTemplate) }}</span>
                </div>
                <div v-if="scope.column.name == 'opera'">
                  <el-dropdown
                    @command="
                      (cmd) => {
                        setTemplate(cmd, scope.row);
                      }
                    "
                  >
                    <i
                      class="iconfont"
                      style="font-size: 16px; line-height: 22px; color: #39adff"
                      >&#xe698;</i
                    >
                    <el-dropdown-menu slot="dropdown">
                      <el-dropdown-item
                        v-for="tp in getTableRowOpts({ scope })"
                        :command="tp.value"
                        :key="tp.value"
                        >{{ tp.label }}</el-dropdown-item
                      >
                    </el-dropdown-menu>
                  </el-dropdown>
                </div>
              </template>
            </hite-main-table>
          </el-tab-pane>
          <el-tab-pane :label="'待选(' + other + ')'" name="other">
            <hite-main-table
              ref="table"
              v-if="current == 'other'"
              v-model="pageModel"
              :page="page"
              @load="loadOther"
              @selectionChange="selectionChange"
            >
              <template #headers>
                <hite-select
                  v-model="x"
                  :options="ops"
                  filterable
                  placeholder="请选择"
                  :disabled="selectNum <= 0"
                  @change="batchSetTemplate"
                  style="width: 280px"
                ></hite-select>
              </template>
              <template v-slot:row="scope">
                <div v-if="scope.column.name == 'monitorTemplate'">
                  <span>{{ getTemplateLabel(scope.row.monitorTemplate) }}</span>
                </div>
                <div v-if="scope.column.name == 'opera'">
                  <el-dropdown
                    @command="
                      (cmd) => {
                        setTemplate(cmd, scope.row);
                      }
                    "
                  >
                    <i
                      class="iconfont"
                      style="font-size: 16px; line-height: 22px; color: #39adff"
                      >&#xe698;</i
                    >
                    <el-dropdown-menu slot="dropdown">
                      <el-dropdown-item
                        v-for="tp in getTableRowOpts({ scope })"
                        :command="tp.value"
                        :key="tp.value"
                        >{{ tp.label }}</el-dropdown-item
                      >
                    </el-dropdown-menu>
                  </el-dropdown>
                </div>
              </template>
            </hite-main-table>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </hite-dialog>
</template>

<script>
import resourceService from "@/api/cmdb/resourceService.js";
import { getTableColumns } from "../../utils/config";

export default {
  name: "ResourceCount",
  components: {},
  props: {
    template: {},
    templates: {},
    resourceClass: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      hits: 0,
      other: 0,
      current: "hits",
      x: "",
      show: true,
      pageModel: {
        columns: getTableColumns(this.resourceClass),
        operation: {
          actions: [],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      ops: [],
      selectNum: 0,
    };
  },
  computed: {},
  watch: {
    templates: {
      handler(val) {
        if (!val) return;

        this.ops.splice(0, this.ops.length);
        this.ops.push({ value: -1, label: "缺省" });

        for (let tp of val) {
          this.ops.push(tp);
        }
      },
      immediate: true,
    },
  },
  created() {
    this.refetchCount();
  },
  methods: {
    refetchCount() {
      this.hits = 0;
      this.other = 0;
      if (this.template != null && this.template.id != null) {
        this.count();
      }
    },
    count() {
      let id = this.template.id;
      let hits = 0;
      let other = 0;
      resourceService
        .group(
          {
            filters: [
              this.__newFilter({
                column: "metaClass",
                comparison: "IN",
                params: this.template.resourceClass,
              }),
            ],
          },
          "monitorTemplate"
        )
        .then((res) => {
          if (res.status == 200) {
            if (res.data != null && Object.keys(res.data)) {
              for (let k of Object.keys(res.data)) {
                let c = res.data[k];
                if (k == "") {
                  if (this.template.isDefault) {
                    hits = hits + c;
                  } else {
                    other = other + c;
                  }
                } else {
                  if (k == id + "") {
                    hits = hits + c;
                  } else {
                    other = other + c;
                  }
                }
              }
            }
            this.hits = hits;
            this.other = other;
          } else {
            console.log(res);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    },
    getTableRowOpts({ scope }) {
      const monitorTemplate = scope.row.monitorTemplate || -1;
      return this.ops.filter((op) => op.value !== monitorTemplate);
    },
    getTemplateLabel(id) {
      if (id == null) {
        return "缺省";
      }
      if (this.templates != null && this.templates.length > 0) {
        for (let tp of this.templates) {
          if (tp.value == id) {
            return tp.label;
          }
        }
      }
      return "";
    },
    loadHits(config) {
      let model = JSON.parse(JSON.stringify(config));
      let filters = [];
      if (this.template.isDefault == true) {
        filters = [
          this.__newFilter({
            column: "monitorTemplate",
            comparison: "EQ",
            params: this.template.id,
            condition: "OR",
          }),
          this.__newFilter({
            column: "monitorTemplate",
            comparison: "IS_N",
            params: null,
            condition: "OR",
          }),
        ];
      } else {
        filters = [
          this.__newFilter({
            column: "monitorTemplate",
            comparison: "EQ",
            params: this.template.id,
          }),
        ];
      }

      model.filters = this.__andFilters(model.filters, filters);
      model.metaClass = this.template.resourceClass;
      resourceService
        .page(model)
        .then((res) => {
          if (res.status == 200) {
            this.page = res.data.rows;
            this.pageModel.total = res.data.total;
          } else {
            this.$error("读取失败", res);
          }
        })
        .catch((err) => {
          this.$error("读取失败", err);
        });
    },
    loadOther(config) {
      let model = JSON.parse(JSON.stringify(config));
      let filters = [];
      if (this.template.isDefault == true) {
        filters = [
          this.__newFilter({
            column: "monitorTemplate",
            comparison: "IS_NN",
            params: null,
          }),
          this.__newFilter({
            column: "monitorTemplate",
            comparison: "NE",
            params: this.template.id,
          }),
        ];
      } else {
        filters = [
          this.__newFilter({
            column: "monitorTemplate",
            comparison: "NE",
            params: this.template.id,
            condition: "OR",
          }),
          this.__newFilter({ column: "monitorTemplate", comparison: "IS_N" }),
        ];
      }

      model.filters = this.__andFilters(model.filters, filters);
      model.metaClass = this.template.resourceClass;
      resourceService
        .page(model)
        .then((res) => {
          if (res.status == 200) {
            this.page = res.data.rows;
            this.pageModel.total = res.data.total;
          } else {
            this.$error("读取失败", res);
          }
        })
        .catch((err) => {
          this.$error("读取失败", err);
        });
    },
    closeSetting() {
      this.$emit("close");
    },
    batchSetTemplate(id) {
      if (id === null) {
        return;
      }
      let selection = this.$refs.table.getSelection();
      if (selection != null && selection.length > 0) {
        this.setTemplate(id, selection);
      } else {
        this.$warn("请选择资源!");
      }
    },
    setTemplate(template, data) {
      if (template == -1) {
        template = null;
      }
      resourceService
        .updateTemplate(template, data)
        .then((res) => {
          if (res.status == 200) {
            this.$refs.table.reloadData();
            this.count();
            this.x = null;
            this.$success("设置成功");
          } else {
            this.$error("设置失败", res);
          }
        })
        .catch((err) => {
          this.$error("设置失败", err);
        });
    },
    selectionChange() {
      let selection = this.$refs.table.getSelection();
      if (selection != null && selection.length > 0) {
        this.selectNum = selection.length;
      } else {
        this.selectNum = 0;
        this.x = null;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.resource-dialog {
  ::v-deep {
    .el-dialog__body {
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    }
  }
}
</style>
