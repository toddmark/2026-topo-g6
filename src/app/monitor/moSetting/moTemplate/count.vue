<template>
  <a v-show="count != '' && all != ''" @click="openSetting" style="color: #39adff">
    <span style="margin-left: 40px; font-size: 14px;">关联资源/资源总数: {{ count + '/' + all }}</span>
    <svg-icon icon-class="select" style="margin-left: 4px; width: 16px; height: 16px" class-name="select"></svg-icon>
    <span style="font-size: 14px;">选择</span>
    <hite-dialog title="设置资源模板" :visible.sync="visible" width="1300px" height="70%">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-if="visible" v-model="pageModel" :page="page" @load="load">
            <template #headers>
              <hite-button type="primary" @click="batchSetThis" icon="shezhidangqian">设为当前</hite-button>
              <hite-button type="primary" @click="batchSetDefault" icon="sheweiquesheng"
                v-if="template.isDefault">设为缺省</hite-button>
            </template>
            <template v-slot:row="scope">
              <span v-if="scope.column.name == 'dmt'">{{ scope.row.monitorTemplate == null?'是':'否' }}</span>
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
        columns: [{ name: "label", label: "名称", width: 200 },
        { name: "metaClass", label: "资源类型", width: 150, type: "meta", widthFixed: true },
        { name: "ip", label: "IP", width: 150, type: "IP", widthFixed: true },
        { name: "dmt", label: "缺省规则", type: "template", width: 80 },
        { name: "description", label: "描述", type: Date, width: 100 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{ name: "edit", label: "设为缺省", icon: "sheweiquesheng", act: this.setDefault, hide: true, validate: this.showDefault },
          { name: "delete", label: "设为当前", icon: "shezhidangqian", act: this.setThis, validate: this.showThis  }]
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