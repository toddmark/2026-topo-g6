<template>
  <div class="ip-picker-wrapper">
    <div class="ip-picker">
      <hite-ip :class="hiteIpClass" v-model="currentValue" :readonlys="readonlys"></hite-ip>
      <div v-if="showOperation" class="append">
        <div class="append-icon">
          <i class="iconfont" @click="openResourceDialog">&#xe693;</i>
        </div>
      </div>
    </div>
    <hite-dialog title="选择资源" width="75%" top="9vh" :visible.sync="resourceFormVisible" @close="closeResourceDialog">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="resourceTable" v-if="resourceFormVisible" v-model="resource.config" :page="resource.page" :immediate="false" @load="loadResourcePage">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeResourceDialog">取消</hite-button>
        <hite-button @click="confirmResource">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import formDataService from "@/api/form/formDataService.js";
import formService from "@/api/form/formService";
import { fetchCredential } from "@/api/requestWrapper/monitor/credentialWrapper";

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
    },
    readonlys: {
      type: Array,
      default: () => ([false, false, false, false])
    },
    meta: {
      type: String,
      default: "Resource"
    },
    needFetchCredential: {
      type: Boolean,
      default: false,
    },
    autoFetchCredential: {
      type: Boolean,
      default: false,
    },
    defaultResourceId: {
      type: Number,
      default: 0,
    },
    protocols: {
      type: Array,
      default: () => [],
    },
    ignore: {
      type: String,
      default: "Subnet,Link,hubDevice,macDevice",
    },
  },
  data() {
    return {
      currentValue: null,
      resourceFormVisible: false,
      resource: {
        config: {},
        page: [],
      },
    }
  },
  computed: {
    showOperation() {
      return !this.ifAllReadOnly;
    },
    ifAllReadOnly() {
      return this.readonlys.every(readonly => readonly);
    },
    hiteIpClass() {
      return {
        "ips-picker-readonly": this.ifAllReadOnly,
      };
    },
  },
  watch: {
    value: {
      handler(v) {
        this.currentValue = v;
      },
      immediate: true
    },
    currentValue: {
      handler(v) {
        this.$emit("change", v);
      },
    }
  },
  created() {
    if (this.autoFetchCredential && this.defaultResourceId) {
      this.emitResourceChange({ resourceId: this.defaultResourceId });
    }
  },
  methods: {
    loadResourcePage(config) {
      const { meta } = this;
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");

      if (formName == null || formName == "") {
        return;
      }

      let model = JSON.parse(JSON.stringify(config));
      let filters = [this.__newFilter({column: "metaClass", comparison: "N_I", params: this.ignore})];
      model.filters = this.__andFilters(model.filters, filters);

      formDataService.page(formName, model, meta).then(res => {
        if (res.status == 200) {
          this.resource.page = res.data.rows;
          this.resource.config.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      })
    },

    openResourceDialog() {
      if (this.ifAllReadOnly) {
        return;
      }
      this.indicatorResourceClassChange()
      this.resourceFormVisible = true
    },
    closeResourceDialog() {
      this.resourceFormVisible = false;
    },
    indicatorResourceClassChange() {
      const meta = 'Resource'
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");

      if (formName == null || formName == "") {
        return;
      }

      formService.get(formName).then(res => {
        if (res.status == 200) {
          this.resource.config = this.__parseTableConfig(res.data.tableConfig, {});
          this.resource.config.selectMode = 'single';
          
          this.$nextTick(() => {
            this.$refs.resourceTable.reloadData();
          })
        } else {
          this.$error("加载表单失败", res);
        }
      }).catch(err => {
        this.$error("加载表单失败", err);
      });
    },
    async confirmResource() {
      const selection = this.$refs.resourceTable.getSelection();

      if (selection == null) {
        this.$message({
          message: '请选择资源',
          type: 'warning'
        });
        return;
      }

      this.currentValue = selection.ip;

      await this.emitResourceChange({ resourceId: selection.id });

      this.$emit("selection-change", selection);
      this.resourceFormVisible = false;
    },
    async emitResourceChange({ resourceId }) {
      const resourceChangeData = { credentials: {} };

      if (this.needFetchCredential) {
        resourceChangeData.credentials = await this.fetchCredential({
          resourceId,
        });
      }

      this.$emit("resource-change", resourceChangeData);
    },
    async fetchCredential({ resourceId }) {
      const { protocols } = this;
      const credentials = await fetchCredential({ resourceId, protocols });

      return credentials;
    },
  }
}
</script>

<style lang="scss" scoped>
.ip-picker {
  display: flex;
  align-items: center;

  .append {
    background: transparent;
    border: 1px solid var(--basic-border-color);
    border-left: none;
    color: #909399;
    vertical-align: middle;
    display: table-cell;
    position: relative;
    border-radius: 0 4px 4px 0;
    padding: 0 20px 0 20px;
    white-space: nowrap;

    .append-icon {
      margin-left: -20px;
      margin-right: -20px;
      padding-left: 12px;
      padding-right: 12px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #39ADFF;

      .iconfont {
        font-size: 16px;
        color: #39ADFF;
      }
    }
  }
}

::v-deep {
  div.ips-wrapper {
    border-radius: 4px 0 0 4px;

    .native-input,
    .dot {
      height: 30px;
    }
  }
}

.ips-picker-readonly {
  flex: 1;
}
</style>
