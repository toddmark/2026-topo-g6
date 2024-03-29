<template>
  <div class="ip-range">
    <div class="el-select__tags" ref="tags" v-if="showText"
         :style="{ 'max-width': inputWidth - 40 + 'px', width: '100%' }">
      <template v-if="data.length > 0">
        <div class="tag-item" v-for="(range, index) in data" :key="index">
          <span :title="range" class="tag-item-text">{{ range }}</span>
          <span class="close-tag" v-if="!disabled" @click="remove(index)">
            <i class="el-input__icon el-icon-circle-close"></i>
          </span>
        </div>
      </template>
    </div>
    <el-input ref="reference" type="text" :class="{ 'input-box':true, 'input-box-not-readonly': !disabled }" readonly
              v-if="showText">
      <template v-slot:append>
        <!-- <div class="append-icon" v-if="!disabled"> -->
        <el-dropdown v-if="!disabled" ref="drop" trigger="click" placement="bottom-end" :hide-on-click="false"
                     @visible-change="handleDDVisibleChange">
          <div class="append-icon">
            <svg-icon :icon-class="icon" style="width: 16px; height: 16px" :class-name="icon"/>
          </div>

          <el-dropdown-menu slot="dropdown" ref="dropdownMenu" :split-button="true" class="ip-range-dropdown-menu">
            <div class="dropdown-menu-main">
              <div class="dropdown-menu-main-header">
                <el-tabs v-if="ifHasBeenShown" v-model="add.mode" class="dropdown-menu-main-header-tabs"
                         @tab-click="handleModeTabClick">
                  <el-tab-pane v-for="opt in options" :name="opt.value" :key="opt.value">
                    <span class="tab-label" slot="label">{{ opt.label }}</span>
                  </el-tab-pane>
                </el-tabs>
                <hite-button class="dropdown-menu-main-cfm-btn" @click="confirmAdd" type="text" size="mini">确定
                </hite-button>
              </div>
              <div class="dropdown-menu-main-body">
                <hite-ip ref="begin" v-model="add.begin" :ifValidateOnChange="false"
                         :ifValidateOnBlur="false"></hite-ip>
                <span class="ip-split" v-if="add.mode == 'subnet'">/</span>
                <hite-radio-group v-model="add.end" class="ip-radio-group" type="button" v-if="add.mode == 'subnet'"
                                  :options="[{ value: '24', label: 'C类' }, { value: '16', label: 'B类' }, { value: '8', label: 'A类' }]"></hite-radio-group>
                <span class="ip-split" v-if="add.mode == 'range'">-</span>
                <hite-ip ref="end" :readonlys="[false, false, false, false]" v-model="add.end"
                         v-if="add.mode == 'range'" :ifValidateOnChange="false" :ifValidateOnBlur="false"></hite-ip>
              </div>
            </div>
          </el-dropdown-menu>
        </el-dropdown>
        <!-- </div> -->
      </template>
    </el-input>
    <el-dropdown v-if="!disabled && !showText" ref="drop" trigger="click" placement="bottom-end" :hide-on-click="false"
                 @visible-change="handleDDVisibleChange">
      <div class="dropdown-icon">
        <svg-icon :icon-class="icon" style="width: 16px; height: 16px" :class-name="icon"/>
      </div>

      <el-dropdown-menu slot="dropdown" ref="dropdownMenu" :split-button="true" class="ip-range-dropdown-menu">
        <div class="dropdown-menu-main">
          <div class="dropdown-menu-main-header">
            <el-tabs v-if="ifHasBeenShown" v-model="add.mode" class="dropdown-menu-main-header-tabs"
                     @tab-click="handleModeTabClick">
              <el-tab-pane v-for="opt in options" :name="opt.value" :key="opt.value">
                <span class="tab-label" slot="label">{{ opt.label }}</span>
              </el-tab-pane>
            </el-tabs>
            <hite-button class="dropdown-menu-main-cfm-btn" @click="confirmAdd" type="text" size="mini">确定
            </hite-button>
          </div>
          <div class="dropdown-menu-main-body">
            <hite-ip ref="begin" v-model="add.begin" :ifValidateOnChange="false" :ifValidateOnBlur="false"></hite-ip>
            <span class="ip-split" v-if="add.mode == 'subnet'">/</span>
            <hite-radio-group v-model="add.end" class="ip-radio-group" type="button" v-if="add.mode == 'subnet'"
                              :options="[{ value: '24', label: 'C类' }, { value: '16', label: 'B类' }, { value: '8', label: 'A类' }]"></hite-radio-group>
            <span class="ip-split" v-if="add.mode == 'range'">-</span>
            <hite-ip ref="end" :readonlys="[false, false, false, false]" v-model="add.end" v-if="add.mode == 'range'"
                     :ifValidateOnChange="false" :ifValidateOnBlur="false"></hite-ip>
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
      default: ""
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
    },
    ifValidateOnChange: {
      type: Boolean,
      default: true,
    }
  },
  data() {
    let ops = {
      "ip": {value: 'ip', label: 'IP'},
      "subnet": {value: 'subnet', label: '子网'},
      "range": {value: 'range', label: '网段'},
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
    if (this.value != null && this.value != "") {
      if (this.multiple) {
        data = this.value;
      } else {
        data = [this.value];
      }
    }
    return {
      data: data,
      add: {
        begin: "",
        end: end,
        mode: this.defaultMode,
        // 记录上次选择的mode
        lastSelectedMode: this.defaultMode,
      },
      options: options,
      inputWidth: 0,
      initialInputHeight: 0,
      // tabs是否展示过
      ifHasBeenShown: false,
      resizeHandler: () => {
        this.resetInputHeight()
      }
    }
  },
  created() {
  },
  mounted() {
    if (this.showText) {
      const input = this.$refs.reference.$el.querySelector("input");
      this.initialInputHeight = input.getBoundingClientRect().height;
      this.$nextTick(() => {
        this.inputWidth = this.$refs.reference.$el.getBoundingClientRect().width;
        this.resetInputHeight();
      });
      window.addEventListener("resize", this.resizeHandler);
    }
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.resizeHandler);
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
          this.validateOnChange(val);
        } else {
          if (val.length == 0) {
            this.$emit("change", "");
            this.validateOnChange("");
          } else {
            this.$emit("change", val[0]);
            this.validateOnChange(val[0]);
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
        if (this.data.length > 0) {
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

        // 匹配最后一位是一个或多个0的IP地址的正则表达式
        const patternEndWith0 = /\b(?:\d{1,3}\.){3}(?:0+|0+)\b/g;
        const patternEndWith255 = /\b(?:\d{1,3}\.){3}255\b/g;

        if (patternEndWith0.test(this.add.begin)) {
          return this.$error("起始地址不能以0结尾");
        }

        if (patternEndWith255.test(this.add.end)) {
          return this.$error("结束地址不能以255结尾");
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
        if (this.showText) {
          const tags = this.$refs.tags;
          if (tags && tags.getBoundingClientRect().height == 0) {
            return
          }
          const tagsHeight = tags
            ? Math.round(tags.getBoundingClientRect().height)
            : 0;
          if (this.data == null || this.data.length == 0) {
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
    enterClick(event) {
      this.confirmAdd();
    },
    handleModeTabClick() {
      this.add.lastSelectedMode = this.add.mode;
      // 重新渲染dropdown-menu的位置
      this.$nextTick(() => {
        this.$refs.dropdownMenu.updatePopper();
      });
    },
    handleEnterKeyDown(e) {
      const key = e.keyCode

      // keycode of enter key
      if (key === 13) {
        this.confirmAdd();
      }
    },
    handleDDVisibleChange(val) {
      this.ifHasBeenShown = true;
      // 显示时监听按下enter，隐藏时移除
      if (val) {
        this._handleEnterKeyDown = this.handleEnterKeyDown.bind(this);
        document.addEventListener("keydown", this._handleEnterKeyDown);
      } else {
        document.removeEventListener("keydown", this._handleEnterKeyDown);
        this._handleEnterKeyDown = null;
      }
    },
    validateOnChange(val) {
      if (this.ifValidateOnChange) {
        this.dispatch('ElFormItem', 'el.form.change', [val]);
      }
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
      color: var(--basic-font-color);
      height: 100%;
      vertical-align: middle;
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

  .input-box-not-readonly {
    ::v-deep .el-input__inner {
      background: var(--date-editor-bg);
      border: 1px solid var(--date-editor-border-color);
    }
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
  padding-top: 0;
  padding-bottom: 0;

  .dropdown-menu-main {
    padding-bottom: 10px;
    // min-width: 300px;
    min-width: 216px;

    .dropdown-menu-main-header {
      position: relative;

      .dropdown-menu-main-cfm-btn {
        position: absolute;
        right: 0;
        top: 0;
        border: none;
        padding: 6px 8px 2px 0;
      }
    }

    .dropdown-menu-main-body {
      display: flex;
      margin: 10px 8px 0;
      font-size: 14px;

      .ips-wrapper {
        width: 168px;
        padding: 0 10px;
        font-size: 14px;
      }

      .ip-split {
        font-size: 14px;
        height: 32px;
        line-height: 32px;
        margin-left: 4px;
        margin-right: 4px;
        color: var(--ip-range-split-color);
      }
    }
  }
}

::v-deep {
  .dropdown-menu-main-header-tabs {
    padding-top: 6px;

    &.el-tabs.el-tabs--top .el-tabs__header {
      margin-bottom: 0;

      .el-tabs__nav-scroll {
        padding: 0 44px 0 8px;

        .el-tabs__nav {
          padding-bottom: 2px;

          .el-tabs__item {
            height: 22px;
            line-height: 22px;
            padding: 0;

            .tab-label {
              padding: 0 8px;
              user-select: none;;
            }
          }
        }
      }
    }

    .dropdown-menu-main-cfm-btn {
      font-size: 14px;
    }
  }

  .dropdown-menu-main-cfm-btn {
    & > span {
      display: inline-block;
      height: 22px;
      line-height: 22px;
      color: #39ADFF;
    }
  }


  .ips-wrapper {
    .native-input {
      height: 30px;
    }

    .dot {
      height: 30px !important;
    }
  }

  .ip-radio-group {
    .el-radio-button .el-radio-button__inner {
      padding: 0 5px;
      color: var(--basic-font-color);
      background-color: var(--basic-bg-color);
      border-color: var(--basic-border-color);
    }

    .el-radio-button__orig-radio:checked + .el-radio-button__inner {
      color: #39ADFF;
      border-color: #39ADFF;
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
