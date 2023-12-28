<template>
  <hite-button @click="openSetting" label="关联资源">
    <hite-dialog title="资源模板" :visible.sync="visible" width="1300px" height="70%">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <el-tabs type="card" class="value-table" v-model="current" tab-position="top">
            <el-tab-pane :label="'已命中(' + hits + ')'" name="hits">
              <hite-main-table ref="table" v-if="current == 'hits'" v-model="pageModel" :page="page" @load="load">
                <template #headers>
                  <hite-button type="primary" @click="batchSetThis">设为当前</hite-button>
                  <hite-button type="primary" @click="batchSetDefault" v-if="template.isDefault">设为缺省</hite-button>
                </template>
              </hite-main-table>
            </el-tab-pane>
            <el-tab-pane :label="'待选(' + other + ')'" name="other">
              <hite-main-table ref="table" v-if="current == 'other'" v-model="pageModel" :page="page" @load="load">
                <template #headers>
                  <hite-button type="primary" @click="batchSetThis">设为当前</hite-button>
                  <hite-button type="primary" @click="batchSetDefault" v-if="template.isDefault">设为缺省</hite-button>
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
  </hite-button>
</template>

<script>
import resourceService from '@/api/cmdb/resourceService.js';

export default {
  name: 'moTemplate',
  components: {
  },
  props: {
    template: {
    }
  },
  data() {
    return {
      hits: "",
      other: "",
      current: "hits",
      visible: false,
      pageModel: {
        columns: [{ name: "label", label: "名称", width: 200 },
        { name: "metaClass", label: "资源类型", width: 150, type: "meta", widthFixed: true },
        { name: "ip", label: "IP", width: 150, type: "IP", widthFixed: true },
        { name: "description", label: "描述", type: Date, width: 100 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{ name: "edit", label: "设为缺省", icon: "sheweiquesheng", act: this.setDefault, hide: true, validate: this.showDefault },
          { name: "delete", label: "设为当前", icon: "shezhidangqian", act: this.setThis, validate: this.showThis }]
        },
        sort: { column: 'updatedTime', order: 'desc' }
      },
      page: []
    }
  },
  computed: {
  },
  watch: {
    template: {
      handler(val) {
        this.hits = "";
        this.other = "";
        if (val != null && val.id != null) {
          this.count();
          // this.getOtherCount();
        }
      },
      immediate: true
    }
  },
  created() {
  },
  methods: {
    count() {
      let id = this.template.id;
      resourceService.group({filters: [this.__newFilter("metaClass", "IN", this.template.resourceClass)]}, "monitorTemplate").then(res => {
        if (res.status == 200) {
          this.hits = res.data.total + "";
        } else {
          console.log(res);
        }
        console.log(res);
      }).catch(err => {
        console.log(err);
      });
      // let resourceClass = this.template.resourceClass;
      // let isDefault = this.template.isDefault;
      // let filters = [this.__newFilter("monitorTemplate", "EQ", id, "OR")];
      // if (isDefault == true) {
      //   filters.push(this.__newFilter("monitorTemplate", "IS_N", null, "OR"));
      // }
      // let params = { metaClass: resourceClass, pageNum: 1, pageSize: 0, filters: filters }
      // resourceService.page(params).then(res => {
      //   if (res.status == 200) {
      //     this.hits = res.data.total + "";
      //   } else {
      //     console.log(res);
      //   }
      // }).catch(err => {
      //   console.log(err);
      // });
    },
    getOtherCount() {
      let resourceClass = this.template.resourceClass;
      let params = { metaClass: resourceClass, pageNum: 1, pageSize: 0, filters: [] }
      resourceService.page(params).then(res => {
        if (res.status == 200) {
          this.other = res.data.total + "";
        } else {
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      });
    },
    load(config) {
      let model = JSON.parse(JSON.stringify(config));
      let filters = [];
      if (this.template.isDefault == true) {
        // filters = [this.__newFilter("monitorTemplate", "NE", this.template.id, "AND"),
        filters = [this.__newFilter("monitorTemplate", "IS_NN", null, "AND")];
      } else {
        filters = [this.__newFilter("monitorTemplate", "NE", this.template.id, "OR"),
        this.__newFilter("monitorTemplate", "IS_N", null, "OR")];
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
    showDefault(row) {
      return row.monitorTemplate != null;
    },
    showThis(row) {
      return row.monitorTemplate != this.template.id;
    },
    openSetting() {
      this.visible = true;
    },
    closeSetting() {
      console.log("ss");
      this.visible = false;
      this.page = [];
    },
    batchSetThis() {
      let selection = this.$refs.table.getSelection();
      if (selection != null && selection.length > 0) {
        this.update(this.template.id, selection);
      } else {
        this.$warn("请选择资源!");
      }
    },
    batchSetDefault() {
      let selection = this.$refs.table.getSelection();
      if (selection != null && selection.length > 0) {
        this.update(null, selection);
      } else {
        this.$warn("请选择资源!");
      }
    },
    setThis(row) {
      this.update(this.template.id, row);
    },
    setDefault(row) {
      this.update(null, row);
    },
    update(template, data) {
      resourceService.updateTemplate(template, data).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
          this.getHitCount();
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