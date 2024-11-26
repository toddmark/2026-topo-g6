<template>
  <div class="mib-select-container">
    <hite-input :value="showConvertValue? oidLabel: value" @input="inputChange" :readonly="showConvertValue? true: false">
      <div class="append-input" slot="append">
        <div class="button-item" @click="openMibDialog">
          <hite-button class="button-item-btn" icon="&#xe693;"></hite-button>
        </div>
        <div class="button-item" @click="convertShowType">
          <hite-button class="button-item-btn" :icon="showConvertValue? '&#xe6dc;': '&#xe6db;'" :disabled="(value == null || value === '') && convertDisabled"></hite-button>
        </div>
      </div>
    </hite-input>
    <hite-dialog class="common-dialog" :visible.sync="mibDialogVisible" title="类型" width="500px" top="9vh" @close="closeMibDialog">
      <div class="dialog-wrapper dialog-form">
        <div class="mib-tree-wrapper">
          <mib-tree @nodeClick="mibClick"></mib-tree>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeMibDialog">取消</hite-button>
        <hite-button @click="confirmSelect">确定</hite-button>
      </span>
    </hite-dialog>
  </div>
</template>
<script>
import MibTree from "@/app/components/oid/tree/index.vue"
import mibOidService from '@/api/monitor/mibOidService.js';

export default {
  components: {
    MibTree
  },
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
  },
  data() {
    return {
      mibDialogVisible: false,
      clickItem: null,
      selectedItem: null,
      showConvertValue: false,
      convertDisabled: false,
      oidLabel: ''
    }
  },

  created() {
  },
  watch: {
  },
  methods: {
    openMibDialog() {
      this.clickItem = null
      this.mibDialogVisible = true
    },
    confirmSelect() {
      if(this.clickItem == null) {
        this.$message({
          message: '请先选择MIB库',
          type: 'warning'
        });
        return
      }
      this.selectedItem = this.clickItem
      this.$emit("change", this.selectedItem.oid)
      this.mibDialogVisible = false;
    },
    inputChange(v) {
      this.$emit("change", v)
    },
    closeMibDialog() {
      this.mibDialogVisible = false;
    },
    mibClick(data, node) {
      this.clickItem = data
    },
    convertShowType() {
      if(this.value == null || this.value === '') {
        return
      }
      const flag = this.showConvertValue
      this.showConvertValue = !flag
      if(this.showConvertValue) { // 显示oid名称
        this.convertDisabled = true
        mibOidService.getOidTransferByOid([this.value]).then(res => {
          if (res.status == 200) {
            const findOid = res.data[this.value]
            if(findOid) {
              this.oidLabel = findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName
            } else {
              this.showConvertValue = flag // 没查到oid信息，showConvertValue变量还原过来
              this.$message({
                message: '没有查询到此OID的信息！',
                type: 'warning'
              });
              return
            }
          } else {
            this.$errorTip(res.message)
          }
        }).finally(() => {
          this.convertDisabled = false
        })
      } else {
        this.oidLabel = ''
      }
    }
  }
}
</script>

<style lang="scss">
.mib-tree-wrapper {
  height: 400px;
  overflow: auto;
}
</style>
<style lang="scss" scoped>
::v-deep {
  .el-input .el-input-group__append {
    background: transparent;
    text-align: center;
    padding: 0;
  }
  .append-input {
    display: flex;
    align-items: center;
    user-select: none;
    .button-item {
      height: 100%;
      cursor: pointer;
      padding: 0 10px;
      &:first-of-type {
        border-right: 1px solid var(--input__inner-disabled-border);
      }
      >.el-button {
        margin: 0;
      }
      .button-item-btn {
        color: #39ADFF;
        position: relative;
      }
    }
  }
}
</style>
