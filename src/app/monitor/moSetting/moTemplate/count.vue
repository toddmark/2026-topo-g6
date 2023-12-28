<template>
  <a>
    <hite-button @click="openSetting" label="关联资源">
    </hite-button>
    <hite-dialog title="关联资源" :visible.sync="show" width="1300px" height="70%" top="9vh" :append-to-body="false">
      <div class="dialog-wrapper" v-if="show">
        <div class="dialog-table">
          <el-tabs type="card" class="value-table" v-model="current" tab-position="top">
            <el-tab-pane :label="'已命中(' + hits + ')'" name="hits">
              <hite-main-table ref="table" v-if="current == 'hits'" v-model="pageModel" :page="page" @load="loadHits">
                <template #headers>
                  <hite-select v-model="x" :options="ops" filterable placeholder="请选择" @change="batchSetTemplate" style="width: 280px;"></hite-select>
                  <!-- <el-dropdown @command="batchSetTemplate">
                    <el-input type="primary" placeholder="设置模板"></el-input>
                    <template>
                      <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item v-for="tp in ops" :command="tp.value" :key="tp.value">{{ tp.label
                        }}</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown> -->
                </template>
                <template v-slot:row="scope">
                  <div v-if="scope.column.name == 'monitorTemplate'">
                    <span>{{ getTemplateLabel(scope.row.monitorTemplate) }}</span>
                  </div>
                  <div v-if="scope.column.name == 'opera'">
                    <el-dropdown @command="(cmd) => { setTemplate(cmd, scope.row); }">
                      <i class="iconfont" style="font-size: 16px; line-height: 22px; color: #39ADFF;">&#xe698;</i>
                      <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item v-for="tp in ops" :command="tp.value" :key="tp.value">{{ tp.label
                        }}</el-dropdown-item>
                      </el-dropdown-menu>
                    </el-dropdown>
                  </div>
                </template>
              </hite-main-table>
            </el-tab-pane>
            <el-tab-pane :label="'待选(' + other + ')'" name="other">
              <hite-main-table ref="table" v-if="current == 'other'" v-model="pageModel" :page="page" @load="loadOther">
                <template #headers>
                  <el-dropdown @command="batchSetTemplate">
                    <el-button type="primary">设置模板<i class="el-icon-arrow-down el-icon--right"></i></el-button>
                    <template>
                      <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item v-for="tp in ops" :command="tp.value" :key="tp.value">{{ tp.label
                        }}</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </template>
                <template v-slot:row="scope">
                  <div v-if="scope.column.name == 'monitorTemplate'">
                    <span>{{ getTemplateLabel(scope.row.monitorTemplate) }}</span>
                  </div>
                  <div v-if="scope.column.name == 'opera'">
                    <el-dropdown @command="(cmd) => { setTemplate(cmd, scope.row); }">
                      <i class="iconfont" style="font-size: 16px; line-height: 22px; color: #39ADFF;">&#xe698;</i>
                      <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item v-for="tp in ops" :command="tp.value" :key="tp.value">{{ tp.label
                        }}</el-dropdown-item>
                      </el-dropdown-menu>
                    </el-dropdown>
                  </div>
                </template>
              </hite-main-table>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeSetting">关闭</hite-button>
      </div>
    </hite-dialog>
  </a>
</template>

<script>
import resourceService from '@/api/cmdb/resourceService.js';

export default {
  name: 'moTemplate',
  components: {
  },
  props: {
    template: {
    },
    templates: {
    }
  },
  data() {
    return {
      hits: 0,
      other: 0,
      current: "hits",
      x: "",
      show: false,
      pageModel: {
        columns: [{ name: "label", label: "资源名称", width: 200 },
        { name: "ip", label: "管理IP", width: 150, type: "IP", widthFixed: true },
        { name: "monitorTemplate", label: "监控规则", type: "template", width: 150 },
        { name: "opera", label: "操作", type: "template", sortable: false, width: 80, widthFixed: true }
        ],
        operation: {
          actions: []
        },
        sort: { column: 'updatedTime', order: 'desc' }
      },
      page: [],
      ops: [],
      otherOps: [],
    }
  },
  computed: {
  },
  watch: {
    template: {
      handler(val) {
        this.hits = 0;
        this.other = 0;
        this.ops.splice(0, this.ops.length);
        this.otherOps.splice(0, this.otherOps.length);
        if (val != null && val.id != null) {
          this.count();
          this.ops.push({ value: -1, label: "缺省" });
          for (let tp of this.templates) {
            this.ops.push(tp);
          }
        }
      },
      immediate: true
    },
  },
  created() {
  },
  methods: {
    count() {
      let id = this.template.id;
      let hits = 0;
      let other = 0;
      resourceService.group({ filters: [this.__newFilter("metaClass", "IN", this.template.resourceClass)] }, "monitorTemplate").then(res => {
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
                if (k == (id + "")) {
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
      }).catch(err => {
        console.log(err);
      });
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
        filters = [this.__newFilter("monitorTemplate", "EQ", this.template.id, "OR"),
        this.__newFilter("monitorTemplate", "IS_N", null, "OR")];
        
      } else {
        filters = [this.__newFilter("monitorTemplate", "EQ", this.template.id)]
      }

      model.filters = this.__andFilters(model.filters, filters);
      model.metaClass = this.template.resourceClass;
      resourceService.page(model).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.pageModel.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    loadOther(config) {
      let model = JSON.parse(JSON.stringify(config));
      let filters = [];
      if (this.template.isDefault == true) {
        filters = [this.__newFilter("monitorTemplate", "IS_NN", null),
        this.__newFilter("monitorTemplate", "NE", this.template.id)];
      } else {
        filters = [this.__newFilter("monitorTemplate", "NE", this.template.id, "OR"),
        this.__newFilter("monitorTemplate", "IS_N")];
      }

      model.filters = this.__andFilters(model.filters, filters);
      model.metaClass = this.template.resourceClass;
      resourceService.page(model).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.pageModel.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    openSetting() {
      this.show = true;
    },
    closeSetting() {
      this.show = false;
    },
    batchSetTemplate(id) {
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
      resourceService.updateTemplate(template, data).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
          this.count();
          this.x = null;
          this.$success("设置成功");
        } else {
          this.$error("设置失败", res);
        }
      }).catch(err => {
        this.$error("设置失败", err);
      })
    }
  },
};
</script>