<template>
  <a v-show="count != '' && all != ''" @click="openSetting" style="color: #39adff">
    <span style="margin-left: 100px">已关联资源 {{ count + ' / ' + all }}</span>
    <svg-icon icon-class="setting" style="margin-left: 4px; width: 16px; height: 16px" class-name="setting" />

    <hite-dialog title="设置资源模板" :visible.sync="visible" width="1300px" height="70%">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-if="visible" v-model="pageModel" :page="page" @load="load">
            <template #headers>
              <hite-button type="primary" @click="setThis">设为当前</hite-button>
              <hite-button type="primary" @click="setDefault" v-if="template.isDefault">设为缺省</hite-button>
            </template>
          </hite-main-table>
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
    }
  },
  data() {
    return {
      count: "",
      all: "",
      visible: false,
      pageModel: {
        columns: [{ name: "label", label: "名称", width: 100 },
        { name: "metaClass", label: "资源类型", width: 150, type: "meta", widthFixed: true },
        { name: "ip", label: "IP", width: 150, type: "IP", widthFixed: true },
        { name: "description", label: "描述", type: Date, width: 100 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{ name: "edit", label: "设为缺省", icon: "edit", act: this.setDefault, hide: true, validate: this.showDefault },
          { name: "delete", label: "设为当前", icon: "delete", act: this.setThis }]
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
        this.count = "";
        this.all = "";
        if (val != null && val.id != null) {
          this.getCount();
          this.getAll();
        }
      },
      immediate: true
    }
  },
  created() {
  },
  methods: {
    getCount() {
      let id = this.template.id;
      let resourceClass = this.template.resourceClass;
      let isDefault = this.template.isDefault;
      let filters = [this.__newFilter("monitorTemplate", "EQ", id, "OR")];
      if (isDefault == true) {
        filters.push(this.__newFilter("monitorTemplate", "IS_N", null, "OR"));
      }
      let params = { metaClass: resourceClass, pageNum: 1, pageSize: 0, filters: filters }
      resourceService.page(params).then(res => {
        if (res.status == 200) {
          this.count = res.data.total + "";
        } else {
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      });
    },
    getAll() {
      let resourceClass = this.template.resourceClass;
      let params = { metaClass: resourceClass, pageNum: 1, pageSize: 0, filters: [] }
      resourceService.page(params).then(res => {
        if (res.status == 200) {
          this.all = res.data.total + "";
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
        filters = [this.__newFilter("monitorTemplate", "NE", this.template.id, "AND"),
        this.__newFilter("monitorTemplate", "IS_NN", null, "AND")];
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
    showDefault() {
      return this.template.isDefault == true;
    },
    openSetting() {
      this.visible = true;
    },
    closeSetting() {
      this.visible = false;
      this.page = [];
    },
    batchSetThis() {

    },
    batchSetDefault() {

    },
    setThis(row) {
      let data = { id: row.id, metaClass: row.metaClass, monitorTemplate: this.template.id };
      this.update(data);
    },
    setDefault(row) {
      let data = { id: row.id, metaClass: row.metaClass, monitorTemplate: null };
      this.update(data);
    },
    update(data) {
      resourceService.update(data).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
          this.getCount();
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