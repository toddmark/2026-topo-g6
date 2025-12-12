<template>
  <el-col :span="24">
    <hite-reference :items="credential" paramKey="name" paramLabel="name" :closable="false" :clickable="false"
      @closeItem="deleteCredential" placeholder="请选择" v-if="!readonly">
      <div class="append-icon" title="选择访问凭据" style="padding-left: 1px; padding-right: 1px;">
        <i
          class="iconfont"
          style="font-size: 16px; color: #39adff"
          @click="openSelect"
          >&#xe693;</i
        >
        <hite-checkbox
          v-if="checkboxVisible"
          class="checkbox-protocol"
          :value="checkboxValue"
          @change="checkboxChange"
        ></hite-checkbox>
      </div>
    </hite-reference>
    <hite-input v-model="this.credential.name" readonly v-else/>
    <hite-dialog :visible.sync="select.show" title="选择访问凭据" width="65%" top="9vh" @close="closeSelect">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-if="select.show" v-model="select.config" :page="select.page" @load="loadPage"
            @selectionChange="selectChange">
          </hite-main-table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSelect">取消</hite-button>
        <hite-button :disabled="select.item == null" @click="confirmSelect">确定</hite-button>
      </span>
    </hite-dialog>
  </el-col>
</template>
<script>

import credentialService from '@/api/monitor/credentialService.js';

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    protocol: {
      type: String,
    },
    readonly: {
      type: Boolean,
      default: false
    },
    checkboxVisible: {
      type: Boolean,
      default: false,
    },
    checkboxValue: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      credential: {},
      select: {
        config: {
          selectMode: "single",
          columns: [{ name: "name", label: "凭据标识", width: 100 },
        { name: "protocol", label: "协议类型", type: "enum", enum: "monitor_credential_protocol", width: 100 },
        { name: "resourceClass", label: "资源类型", type: "meta", width: 120},
        { name: "description", label: "描述", width: 150, sortable: false },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },],
          sort: { column: 'updatedTime', order: 'desc' }
        },
        page: [],
        item: null,
        show: false
      },
    }
  },

  created() {
    if (this.value != null && this.value != "") {
      this.get(this.value);
    }
  },

  watch: {
    value: {
      handler(val) {
        if(this.value != null && this.value != ""){
          this.get(val);
        }else{
          this.credential = {};
        }
      },
      deep: true
    },

    credential: {
      handler(val) {
        if (val == null || val.name == null) {
          this.$emit("change", "");
        } else {
          this.$emit("change", val.name);
        }
      },
      deep: true
    }
  },
  methods: {
    get(val){
      credentialService.get(val).then(res => {
        if (res.status == 200) {
          this.credential = res.data;
        } else {
          // this.$error("表单查询失败", res);
          this.credential = { name: val };
        }
      })
    },
    deleteCredential() {
      this.credential = {};
    },
    openSelect() {
      this.select.show = true;
    },
    loadPage(config) {
      if(this.protocol != null && this.protocol.length > 0){
        config.protocol = this.protocol;
      }

      credentialService.page(config).then(res => {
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
      this.credential = this.select.item;
      this.$emit("select", this.credential);
      this.closeSelect();
    },
    closeSelect() {
      this.select.item = null;
      this.select.page = [];
      this.select.show = false;
    },
    checkboxChange(value) {
      const { protocol } = this;
      this.$emit("checkbox-change", { value, protocol });
    },
  }
}
</script>

<style lang="scss" scoped>
.checkbox-protocol {
  height: 32px;
  line-height: 32px;
  margin-left: 12px;
  border-left: 1px solid var(--basic-border-color);
  padding-left: 12px;
}
::v-deep {
  .el-input-group__append {
    width: 20px;
    padding-left: 11px;
    .append-icon {
      position: relative;
      left: 4px;
    }
  }
}
</style>
