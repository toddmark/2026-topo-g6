<template>
  <div class="ip-range">
    <div class="el-select__tags" ref="tags" v-if="showText" :style="{ 'max-width': inputWidth - 40 + 'px', width: '100%' }">
      <template v-if="data.length > 0">
        <div class="tag-item" v-for="(range, index) in data" :key="index">
          <span :title="range" class="tag-item-text">{{ range }}</span>
          <span class="close-tag" v-if="!disabled" @click="remove(index)">
            <i class="el-input__icon el-icon-circle-close"></i>
          </span>
        </div>
      </template>
    </div>
    <el-input ref="reference" type="text" class="input-box" readonly v-if="showText">
      <template v-slot:append>
        <!-- <div class="append-icon" v-if="!disabled"> -->
          <el-dropdown v-if="!disabled" ref="drop" trigger="click" placement="bottom-end">
            <div class="append-icon">
              <svg-icon :icon-class="icon" style="width: 16px; height: 16px" :class-name="icon" />
            </div>

            <el-dropdown-menu slot="dropdown" :split-button="true" class="ip-range-dropdown-menu">
              <div class="dropdown-menu-main">
                <div class="dropdown-menu-main-header">
                  <hite-radio-group v-model="add.mode" :type="'button'"
                    :options="options"></hite-radio-group>
                  <hite-button @click="confirmAdd" type="primary" size="mini">确定</hite-button>
                </div>
                <div class="dropdown-menu-main-body">
                  <hite-ip ref="begin" v-model="add.begin" @enter="enterClick"></hite-ip>
                  <span class="ip-split" v-if="add.mode == 'subnet'">/</span>
                  <hite-radio-group v-model="add.end" type="button" v-if="add.mode == 'subnet'"
                      :options="[{ value: '24', label: 'C类' }, { value: '16', label: 'B类' }, { value: '8', label: 'A类' }]"></hite-radio-group>
                  <span class="ip-split" v-if="add.mode == 'range'">-</span>
                  <hite-ip ref="end" :readonlys="[true, true, false, false]" v-model="add.end"  v-if="add.mode == 'range'" @enter="enterClick"></hite-ip>
                </div>
              </div>
            </el-dropdown-menu>
          </el-dropdown>
        <!-- </div> -->
      </template>
    </el-input>
    <el-dropdown v-if="!disabled && !showText" ref="drop" trigger="click" placement="bottom-end">
      <div class="dropdown-icon">
        <svg-icon :icon-class="icon" style="width: 16px; height: 16px" :class-name="icon" />
      </div>

      <el-dropdown-menu slot="dropdown" :split-button="true" class="ip-range-dropdown-menu">
        <div class="dropdown-menu-main">
          <div class="dropdown-menu-main-header">
            <hite-radio-group v-model="add.mode" :type="'button'"
              :options="options"></hite-radio-group>
            <hite-button @click="confirmAdd" type="primary" size="mini">确定</hite-button>
          </div>
          <div class="dropdown-menu-main-body">
            <hite-ip ref="begin" v-model="add.begin"></hite-ip>
            <span class="ip-split" v-if="add.mode == 'subnet'">/</span>
            <hite-radio-group v-model="add.end" type="button" v-if="add.mode == 'subnet'"
                :options="[{ value: '24', label: 'C类' }, { value: '16', label: 'B类' }, { value: '8', label: 'A类' }]"></hite-radio-group>
            <span class="ip-split" v-if="add.mode == 'range'">-</span>
            <hite-ip ref="end" :readonlys="[true, true, false, false]" v-model="add.end"  v-if="add.mode == 'range'"></hite-ip>
          </div>
        </div>
      </el-dropdown-menu>
    </el-dropdown>
  </div>
</template>

<script>
export default {
  name: 'HiteIpRange',
  model: {
    prop: 'value',
    event: 'change'
  },
  props: {
    value: {
      type: [String, Array],
      required: true
    },
    multiple: {
      type: Boolean,
      default: false
    },
    modes: {
      type: [String, Array],
      default() {
        return ['ip', 'subnet', 'range']
      }
    },
    defaultMode: {
      type: String,
      default: "range"
    },
    icon: {
      type: String,
      default: "add"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    showText: { // 是否显示左侧选择项输入框
      type: Boolean,
      default: true
    }
  },
  data() {
    let ops = {
      "ip": { value: 'ip', label: 'IP' },
      "subnet": { value: 'subnet', label: '子网' },
      "range": { value: 'range', label: '网段' },
    }
    let modes = this.modes;
    if (!Array.isArray(modes)) {
      modes = modes.split(",");
    }
    let options = [];
    for (let mode of modes) {
      options.push(ops[mode]);
    }
    let end = this.defaultMode == "subnet" ? "24" : "";
    let data = [];
    if(this.value != null && this.value != ""){
      if(this.multiple){
        data = this.value;
      }else{
        data = [this.value];
      }
    }
    return {
      data: data,
      add: {
        begin: "",
        end: end,
        mode: this.defaultMode
      },
      options: options,
      inputWidth: 0,
      initialInputHeight: 0,
    }
  },
  created() {
  },
  mounted() {
    if(this.showText) {
      const input = this.$refs.reference.$el.querySelector("input");
      this.initialInputHeight = input.getBoundingClientRect().height;
      this.$nextTick(() => {
        this.inputWidth = this.$refs.reference.$el.getBoundingClientRect().width;
        this.resetInputHeight();
      });
      window.addEventListener("resize", () => {
        this.resetInputHeight();
      });
    }
      },  
  watch: {
    value: {
      handler(val) {
        this.setData(val);
      },
      deep: true
    },
    data: {
      handler(val) {
        if (this.multiple) {
          this.$emit("change", val);
        } else {
          if (val.length == 0) {
            this.$emit("change", "");
          } else {
            this.$emit("change", val[0]);
          }
        }
        this.resetInputHeight();
      }
    },
    "add.mode": {
      handler(val) {
        if (val == "subnet") {
          this.add.end = "24";
        } else if (val == "range") {
          this.add.end = this.add.begin;
        } else {
          this.add.end = "";
        }
      }
    },
    "add.begin": {
      handler(val) {
        if (this.add.mode == "range") {
          this.add.end = val;
        }
      }
    }
  },
  methods: {
    setData(val) {
      if (val == null || val == "") {
        if(this.data.length > 0){
          this.data.splice(0, this.data.length);
        }
      } else {
        if (this.multiple) {
          this.data = val;
        } else {
          if (this.data.length == 0) {
            this.data.push(val);
          } else {
            this.$set(this.data, 0, val);
          }
        }
      }
    },
    remove(index) {
      this.data.splice(index, 1);
    },
    confirmAdd() {
      if (!this.$refs.begin.validate()) {
        this.$error("请填写正确的IP地址");
        return;
      }
      let r = this.add.begin;
      if (this.add.mode == "range") {
        if (!this.$refs.end.validate()) {
          this.$error("请填写正确的IP地址");
          return;
        }
        r = r + "-" + this.add.end;
      } else if (this.add.mode == "subnet") {
        r = r + "/" + this.add.end;
      }
      if (this.multiple || this.data.length == 0) {
        this.data.push(r);
      } else {
        this.$set(this.data, 0, r);
      }
      this.closeAdd();
      this.$nextTick(() => {
        this.$emit('confirm')
      })
    },
    addChange(val) {
      if (val) {
      } else {
        this.closeAdd()
      }
    },
    closeAdd() {
      this.$refs.drop.hide();
      this.add.mode = this.defaultMode;
      this.add.begin = "";
      this.add.end = "";
    },
    resetInputHeight() {
      this.$nextTick(() => {
        if (!this.$refs.reference) return;
        let inputChildNodes = this.$refs.reference.$el.childNodes;
        let input = [].filter.call(
          inputChildNodes,
          (item) => item.tagName === "INPUT"
        )[0];
        const sizeInMap = this.initialInputHeight || 32;
        let height = null
        if(this.showText) {
          const tags = this.$refs.tags;
          if(tags && tags.getBoundingClientRect().height == 0) {
            return
          }
          const tagsHeight = tags
            ? Math.round(tags.getBoundingClientRect().height)
            : 0;
          if(this.data == null || this.data.length == 0) {
            height = sizeInMap + "px"
          } else {
            height = Math.max(
                tags ? tagsHeight + (tagsHeight > sizeInMap ? 6 : 0) : 0, sizeInMap) + "px";
          }
        } else {
          height = sizeInMap + "px"
        }
        input.style.height = height
      });
    },
    enterClick(event){
      this.confirmAdd();
    },
  }
};
</script>

<style lang="scss" scoped>
.ip-range {
  display: inline-block;
  position: relative;
  width: 100%;
  .tag-item {
    // display: inline-block;
    // flex: 1;
    display: flex;
    padding-left: 8px;
    padding-right: 8px;
    height: 30px;
    line-height: 30px;
    overflow: hidden;

    .tag-item-text {
      display: inline-block;
      font-size: 14px;
      font-weight: 400;
      color: #18afff;
      height: 100%;
      vertical-align: middle;
      cursor: pointer;
      white-space: pre;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .close-tag {
      display: inline-block;
      height: 100%;
      border-radius: 4px;
      text-align: center;
      vertical-align: middle;
      cursor: pointer;

      ::v-deep .el-input__icon {
        line-height: 30px;
        font-size: 12px;
        color: #909399;
      }
    }
  }

  .input-box {
    display: inline-table;
  }
  .dropdown-icon {
    padding-left: 8px;
    padding-right: 8px;
    height: 30px;
    line-height: 30px;
    cursor: pointer;
  }
}

.ip-range-dropdown-menu {
  background: var(--el-dialog__body-bg);
  border: 1px solid var(--el-collapse-item-border-color);
  .dropdown-menu-main {
    padding: 8px 20px;
    min-width: 300px;
    .dropdown-menu-main-header {
      display: flex;
      justify-content: space-between;
    }
    .dropdown-menu-main-body {
      display: flex;
      width: 100%;
      margin-top: 8px;
      .ips-wrapper {
        width: 180px;
      }
      .ip-split {
        font-size: 8px;
        height: 32px;
        line-height: 32px;
        margin-left: 4px;
        margin-right: 4px;
      }
    }
  }
}
</style>
<style lang="scss">
.ip-range-dropdown-menu {
  &.el-popper[x-placement^=bottom], &.el-popper[x-placement^=top] {
    .popper__arrow {
      border-bottom-color: var(--basic-border-color);
      border-top-color: var(--basic-border-color);
  
      &::after {
        border-bottom-color: var(--el-dialog__body-bg);
        border-top-color: var(--el-dialog__body-bg);
      }
    }
  }
  
}
</style>
