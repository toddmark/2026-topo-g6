<template>
  <div class="mib-select-container">
    <div class="oid-wrapper">
      <div class="hite-comp">
        <hite-input :value="oidLabel" readonly v-if="showConvertValue" />
        <el-select class="hite-select" v-model="localValue" filterable :filter-method="oidFilterMethod" @blur="selectBlur" popper-class="hite-select-popper" v-else>
          <el-option :label="item.value" :value="item.value" v-for="item in commonlyUsedOidOptionsCopy" :key="item.name" v-show="item.visible">
            {{ item.value + '(' + item.label + ')' }}
          </el-option>
        </el-select>
      </div>

      <div class="append-input">
        <div class="button-item" @click="convertShowType" :title="nmBtnTip">
          <hite-button
            class="button-item-btn"
            :icon="showConvertValue ? '&#xe6dc;' : '&#xe6db;'"
            :disabled="nmBtnDisabled"
            :label="nmBtnTip"
          >
          </hite-button>
        </div>
        <div class="button-item" @click="openMibDialog" title="选择OID">
          <hite-button class="button-item-btn" icon="&#xe693;" label="选择OID"></hite-button>
        </div>
      </div>

    </div>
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
      oidLabel: '',
      commonlyUsedOidOptions: this.__getEnum('commonly_used_oid')?.options || [],
      commonlyUsedOidOptionsCopy: [],
      localValue: this.value
    }
  },

  created() {
    this.commonlyUsedOidOptionsCopy = this.commonlyUsedOidOptions
    this.commonlyUsedOidOptionsCopy.forEach(option => {
      this.$set(option, 'visible', true)
    })
  },
  computed: {
    nmBtnDisabled() {
      const { localValue, convertDisabled } = this;
      return (localValue == null || localValue === "") && convertDisabled;
    },
    nmBtnTip() {
      const { nmBtnDisabled, showConvertValue } = this;

      if (nmBtnDisabled) {
        return "";
      } else {
        return showConvertValue ? "显示oid" : "显示名称";
      }
    },
  },
  watch: {
    value: {
      handler(val) {
        this.localValue = val
      },
      deep: true
    }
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
    selectBlur(e) {
      //下拉选择和输入失去焦点都会触发blur，但下拉选择会先触发blur，此时e.target.value的值会为空；
      if (e.target.value != null && e.target.value !== '') {
        this.$emit("change", e.target.value)
      } else { // 如果e.target.value为空，可能是下拉选择，也有可能是真的为空，没法区分，需要再延时获取，如果是select，延时后，能获取到值
        setTimeout(() => {
          const val = this.localValue
          this.$emit("change", val)
          this.dispatch('ElFormItem', 'el.form.change', [val]);
        }, 100)
      }
    },
    closeMibDialog() {
      this.mibDialogVisible = false;
    },
    mibClick(data, node) {
      this.clickItem = data
    },
    convertShowType() {
      if(this.localValue == null || this.localValue === '') {
        return
      }
      const flag = this.showConvertValue
      this.showConvertValue = !flag
      if(this.showConvertValue) { // 显示oid名称
        this.convertDisabled = true
        mibOidService.getOidTransferByOid([this.localValue]).then(res => {
          if (res.status == 200) {
            const findOid = res.data[this.localValue]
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
    },
    oidFilterMethod(v) {
      this.$nextTick(() => {
        if(v != null && v !== '') {
          this.commonlyUsedOidOptionsCopy.forEach(option => {
            if(option.value.includes(v) || option.label.includes(v)) {
              option.visible = true
            } else {
              option.visible = false
            }
          })
        } else {
          this.commonlyUsedOidOptionsCopy.forEach(option => {
            option.visible = true
          })
        }
      })
    }
  }
}
</script>

<style lang="scss">
</style>
<style lang="scss" scoped>
.mib-select-container {
  .oid-wrapper {
    display: flex;
    justify-content: flex-start;
    align-items: center;
  }
  .hite-comp {
    flex: 1;
    ::v-deep {
      &>.hite-select {
        .el-input__inner {
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
      }
      &>.el-input {
        .el-input__inner {
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
      }
    }
  }
  .append-input {
    display: flex;
    align-items: center;
    user-select: none;
    height: 32px;
    .button-item {
      width: 32px;
      height: 100%;
      cursor: pointer;
      text-align: center;
      border-top: 1px solid var(--input__inner-disabled-border);
      border-right: 1px solid var(--input__inner-disabled-border);
      border-bottom: 1px solid var(--input__inner-disabled-border);
      &:last-of-type {
        border-top-right-radius: 4px;
        border-bottom-right-radius: 4px;
      }
      .button-item-btn {
        color: #39ADFF;
        position: relative;
      }
    }
  }
}
.mib-tree-wrapper {
  height: 400px;
  overflow: auto;
}
</style>
