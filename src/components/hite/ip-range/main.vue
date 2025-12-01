<template>
  <div class="ip-range">
    <div
      class="el-select__tags"
      ref="tags"
      v-if="showText"
      :style="{
        'max-width': (inputWidth || inputMaxWidth) - 40 + 'px',
        width: '100%',
      }"
    >
      <template v-if="data.length > 0">
        <div class="tag-item" v-for="(range, index) in data" :key="index">
          <span :title="range" class="tag-item-text">{{ range }}</span>
          <span
            class="close-tag"
            v-if="!disabled || (disabled && !disabledHideClose)"
            @click="remove(index)"
          >
            <i class="el-input__icon el-icon-circle-close"></i>
          </span>
        </div>
      </template>
    </div>
    <el-input
      ref="reference"
      type="text"
      :class="{ 'input-box': true, 'input-box-not-readonly': !disabled }"
      readonly
      v-if="showText"
    >
      <template v-slot:append>
        <!-- <div class="append-icon" v-if="!disabled"> -->
        <ip-range-dropdown
          v-if="!disabled"
          :icon="icon"
          :mode.sync="add.mode"
          :begin.sync="add.begin"
          :end.sync="add.end"
          :modes="modes"
          :defaultMode="defaultMode"
          @confirm="handleIpRangeDropdownConfirm"
        >
        </ip-range-dropdown>
        <!-- </div> -->
      </template>
    </el-input>
    <ip-range-dropdown
      v-if="!disabled && !showText"
      :icon="icon"
      :mode.sync="add.mode"
      :begin.sync="add.begin"
      :end.sync="add.end"
      :modes="modes"
      :defaultMode="defaultMode"
      iconWrapperClass="dropdown-icon"
      @confirm="handleIpRangeDropdownConfirm"
    >
    </ip-range-dropdown>
  </div>
</template>

<script>
export default {
  name: "HiteIpRange",
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {
      type: [String, Array],
      default: "",
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    modes: {
      type: [String, Array],
      default() {
        return ["ip", "subnet", "range"];
      },
    },
    defaultMode: {
      type: String,
      default: "range",
    },
    icon: {
      type: String,
      default: "add",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    showText: {
      // 是否显示左侧选择项输入框
      type: Boolean,
      default: true,
    },
    ifValidateOnChange: {
      type: Boolean,
      default: true,
    },
    inputMaxWidth: {
      type: Number,
      default: 0,
    },
    disabledHideClose: {
      // 只读模式，是否隐藏关闭按钮
      type: Boolean,
      default: true,
    },
  },
  data() {
    let modes = this.modes;
    if (!Array.isArray(modes)) {
      modes = modes.split(",");
    }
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
        end: this.getDefaultEnd(),
        mode: this.defaultMode,
      },
      inputWidth: 0,
      initialInputHeight: 0,
      // tabs是否展示过
      ifHasBeenShown: false,
      resizeHandler: () => {
        this.resetInputHeight();
      },
    };
  },
  created() {},
  mounted() {
    if (this.showText) {
      const input = this.$refs.reference.$el.querySelector("input");
      this.initialInputHeight = input.getBoundingClientRect().height;
      this.$nextTick(() => {
        this.inputWidth =
          this.$refs.reference.$el.getBoundingClientRect().width;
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
      deep: true,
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
      },
    },
  },
  methods: {
    setData(val) {
      if (val == null || val == "") {
        if (this.data.length > 0) {
          this.data.splice(0, this.data.length);
        }
      } else {
        if (this.multiple) {
          // 只有当内容真正改变时才更新data，避免无限循环
          const newVal = Array.from(new Set(val));
          if (JSON.stringify(this.data) !== JSON.stringify(newVal)) {
            this.data = newVal;
          }
        } else {
          if (this.data.length == 0) {
            this.data.push(val);
          } else {
            this.$set(this.data, 0, val);
          }
        }
      }
    },
    getDefaultEnd() {
      return this.defaultMode == "subnet" ? "24" : "";
    },
    remove(index) {
      this.data.splice(index, 1);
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
        let height = null;
        if (this.showText) {
          const tags = this.$refs.tags;
          if (tags && tags.getBoundingClientRect().height == 0) {
            return;
          }
          const tagsHeight = tags
            ? Math.round(tags.getBoundingClientRect().height)
            : 0;
          if (this.data == null || this.data.length == 0) {
            height = sizeInMap + "px";
          } else {
            height =
              Math.max(
                tags ? tagsHeight + (tagsHeight > sizeInMap ? 6 : 0) : 0,
                sizeInMap
              ) + "px";
          }
        } else {
          height = sizeInMap + "px";
        }
        input.style.height = height;
      });
    },
    validateOnChange(val) {
      if (this.ifValidateOnChange) {
        this.dispatch("ElFormItem", "el.form.change", [val]);
      }
    },
    handleIpRangeDropdownConfirm(r) {
      if (this.multiple || this.data.length == 0) {
        if (Array.isArray(r)) {
          this.data.push(...r);
        } else {
          this.data.push(r);
        }
      } else {
        this.$set(this.data, 0, r);
      }

      // 点击确认后，清空当前缓存的数据
      this.add.begin = "";
      this.add.end = this.getDefaultEnd();

      this.$nextTick(() => {
        this.$emit("confirm");
      });
    },
  },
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
    padding-right: 4px;
    height: 24px;
    line-height: 22px;
    overflow: hidden;
    background: var(--select-el-tag_bg);
    border: 1px solid var(--select-el-tag_border);
    border-radius: 4px;
    margin-right: 4px;
    margin-top: 2px;
    margin-bottom: 2px;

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
      margin-left: 6px;

      ::v-deep .el-input__icon {
        line-height: 24px;
        font-size: 12px;
        color: #909399;
        width: 12px;
        height: 12px;
        line-height: 1;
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

  ::v-deep {
    .el-select__tags {
      padding-left: 12px;
      padding-right: 43px;
    }
  }
}

::v-deep {
  .dropdown-icon {
    padding-left: 8px;
    padding-right: 8px;
    height: 30px;
    line-height: 30px;
    cursor: pointer;
  }
}

.ip-range {
  ::v-deep .input-box-not-readonly .el-input__inner {
    min-height: 32px !important;
  }
}
</style>
<style lang="scss">
.ip-range-dropdown-menu {
  &.el-popper[x-placement^="bottom"],
  &.el-popper[x-placement^="top"] {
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
