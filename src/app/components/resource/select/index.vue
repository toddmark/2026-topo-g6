<template>
  <div class="resource-select">
    <hite-reference :items="data" paramKey="id" paramLabel="label" @closeItem="deleteData" @clickItem="openDetail"
      placeholder="请选择" :readonly="readonly" :multiple="multiple">
      <div class="append-icon" @click="openSelect" v-if="!readonly">
        <svg-icon icon-class="select" style="width: 16px; height: 16px" class-name="icon-search" />
      </div>
    </hite-reference>
    <el-dialog :visible.sync="select.visible" title="选择资源" width="65%" top="9vh" :close-on-click-modal="false"
      :close-on-press-escape="false" append-to-body>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-if="select.visible" v-model="select.config" :page="select.page" @load="loadPage"
            @selectionChange="selectChange">
          </hite-main-table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeSelect">取消</el-button>
        <el-button type="primary" :disabled="select.item == null" @click="confirmSelect">确定</el-button>
      </span>
    </el-dialog>
    <hite-dialog :visible.sync="detail.visible" title="资源详情" width="65%" top="9vh" :close-on-click-modal="false"
      :close-on-press-escape="false" append-to-body>
      <div class="dialog-wrapper">
        <div class="dialog-body-wrapper">
          <form-body v-model="data" :form="form" :mode="mode" :readonly="true" style="height: 600px"></form-body>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeDetail">确定</el-button>
      </div>
    </hite-dialog>
  </div>
</template>
<script>
import formService from "@/api/form/formService";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";

export default {
  components: { formBody },
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    meta: {
      type: String,
      require: true
    },
    meta: {
      type: String,
      require: true
    },
    defaultLabel: {
      type: String,
      require: false
    },
    multiple: {
      type: Boolean,
      require: false,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    }
  },
  data() {
    let data = {};
    if (this.multiple) {
      data = [];
    }
    return {
      mode: { type: "view" },
      data: data,
      status: 0,
      formName: "",
      form: null,
      select: {
        visible: false,
        config: {},
        page: [],
        item: null
      },
      detail: {
        visible: false,
      },
      label: this.defaultLabel
    };
  },
  created() {
    let meta = this.meta;
    if (meta == null || meta == "") {
      meta = "Resource";
    }
    let formName = this.__getMetaForm(meta, "RESOURCE", "config");
    if (formName == null || formName == "") {
      return;
    }
    this.formName = formName;
    formService.get(this.formName).then(res => {
      if (res.status == 200) {
        this.form = res.data;
        this.select.config = this.__parseTableConfig(this.form.tableConfig, {});
        if (this.multiple) {
          this.select.config.selectMode = "multi";
        } else {
          this.select.config.selectMode = "single";
        }
      } else {
        this.$error("加载表单失败", res);
      }
    }).catch(err => {
      this.$error("加载表单失败", err);
    });
    if (this.value != null) {
      this.getResource(this.value);
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val != null) {
          this.getResource(val);
        } else {
          if (this.multiple) {
            this.data = [];
          } else {
            this.data = {};
          }
        }
      },
      deep: true
    },
    data: {
      handler(val) {
        if (this.multiple) {
          let res = [];
          if (val != null) {
            for (let item of val) {
              res.push(item.id);
            }
          }
          this.$emit("change", res, val);
        } else {
          this.$emit("change", val.id, val);
        }
      },
      deep: true
    },
  },
  methods: {
    getResource(val) {
      if (val == null) {
        return;
      }
      if (this.isSame(val)) {
        return;
      }
      if (this.multiple) {
        if (val != null && val.length > 0) {
          let config = { "pageNum": 1, "pageSize": val.length, "filters": [{ column: "id", comparison: "IN", params: val }] };
          formDataService.page(this.formName, config).then(res => {
            this.status = res.status;
            if (res.status == 200) {
              this.data = res.data.rows;
            } else {
              this.data = [];
              this.$error("读取资源失败", res);
            }
          }).catch(err => {
            this.$error("读取资源失败", err);
          });
        }
      } else {
        formDataService.get(this.formName, val).then(res => {
          this.status = res.status;
          if (res.status == 200) {
            this.data = res.data;
          } else if (res.status == 404) {
            if (this.defaultLabel == null || this.defaultLabel == "") {
              this.label = "已删除";
            }
            this.data = { id: val, label: this.label };
          } else {
            this.data = {};
            this.$error("读取资源失败", res);
          }
        }).catch(err => {
          this.$error("读取资源失败", err);
        });
      }
    },
    isSame(val) {
      if (this.multiple) {
        if (val.length > 0 && this.data != null) {
          let temp = [];
          for (let item of this.data) {
            temp.push(item.id);
          }
          if (JSON.stringify(val) == JSON.stringify(temp)) {
            return true;
          }
        }
      } else {
        return val == this.data.id
      }
      return false;
    },
    openDetail(item, event) {
      if (this.status == 200) {
        this.detail.visible = true;
      }
    },
    closeDetail() {
      this.detail.visible = false;
    },
    deleteData(data) {
      if (this.multiple) {
        const index = this.data.findIndex(d => d.id === data.id)
        if(index >= 0) {
          this.data.splice(index, 1)
        }
      } else {
        this.data = {};
      }
    },
    openSelect() {
      this.select.visible = true;
    },
    loadPage(config) {
      formDataService.page(this.formName, config, this.meta).then(res => {
        if (res.status == 200) {
          this.select.page = res.data.rows;
          this.select.config.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      })
    },
    selectChange(val) {
      this.select.item = val;
    },
    confirmSelect() {
      if (this.multiple) {
        this.select.item.forEach(im => {
          const index = this.data.findIndex(d => d.id === im.id)
          if(index < 0) {
            this.data.push(JSON.parse(JSON.stringify(im)));
          }
        })
      } else {
        this.data = JSON.parse(JSON.stringify(this.select.item));
      }
      this.closeSelect();
    },
    closeSelect() {
      this.select.item = null;
      this.select.page = [];
      this.select.visible = false;
    }
  }
}
</script>

<style lang="scss" scoped>
.resource-select {
  min-height: 32px;
  background: var(--basic-bg-color);
}

.dialog-body-wrapper {
  padding: 8px;
  height: 100%;
  overflow: auto;
}
</style>
