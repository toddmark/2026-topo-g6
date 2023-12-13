<template>
  <div class="el-select clear-input">
    <div
      class="el-select__tags"
      ref="tags"
      :style="{ 'max-width': inputWidth + 'px', width: '100%' }"
    >
      <span>
        <template v-if="getItems.length > 0">
          <div class="tag-item" v-for="item in getItems" :key="item[paramKey]">
            <span :title="item[paramLabel]" :class="valid(item)? 'tag-item-text':'tag-item-text-wrong'" @click="clickItem($event, item)">{{
              item[paramLabel]
            }}</span>
            <span
              class="close-tag"
              v-if="!readonly"
              @click="deleteTag($event, item)"
            >
              <i class="el-input__icon el-icon-circle-close"></i>
            </span>
          </div>
        </template>
      </span>
    </div>
    <el-input
      ref="reference"
      type="text"
      class="input-box"
      :placeholder="currPlaceHolder"
      :readonly="true"
    >
      <template v-slot:append>
        <slot></slot>
      </template>
    </el-input>
  </div>
</template>

<script>
export default {
  name: "HiteReference",
  inheritAttrs: false,
  props: {
    items: {
      type: [Array, Object, Number, String],
    },
    paramKey: {
      type: String,
      default: "id",
    },
    paramLabel: {
      type: String,
      default: "name",
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    clickable:{
      type: Boolean,
      default: true,
    },
    validate: {
      type: Function
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    placeholder: String,
  },
  model: {},
  data() {
    return {
      inputWidth: 0,
      initialInputHeight: 0,
      seriItems:
        this.multiple || (!this.multiple && typeof this.items == "object")
          ? this.items == null
            ? null
            : JSON.parse(JSON.stringify(this.items))
          : this.items,
    };
  },
  computed: {
    currPlaceHolder() {
      if (this.getItems != null && this.getItems.length > 0) {
        return "";
      } else {
        return this.placeholder;
      }
    },
    getItems() {
      if (this.multiple) {
        // 多选
        if (this.items == null || this.items.length === 0) {
          return [];
        }
        if (typeof this.items[0] == "object") {
          // 数组每一项是对象类型
          return this.seriItems;
        } else {
          // 数组每一项是基本类型
          return this.seriItems.map((item) => ({
            [this.paramKey]: item,
            [this.paramLabel]: item,
          }));
        }
      } else {
        // 单选
        if (this.seriItems != null && typeof this.seriItems == "object") {
          // 是对象类型
          return this.seriItems[this.paramKey] != null &&
            this.seriItems[this.paramKey] != ""
            ? [this.seriItems]
            : [];
        } else if (this.seriItems != null) {
          // 是基本类型
          return [
            {
              [this.paramKey]: this.seriItems,
              [this.paramLabel]: this.seriItems,
            },
          ];
        } else {
          return [];
        }
      }
    },
  },
  watch: {
    items: {
      handler(newValue, oldValue) {
        this.resetInputHeight();
        this.seriItems =
          this.multiple || (!this.multiple && typeof this.items == "object")
            ? this.items == null
              ? null
              : JSON.parse(JSON.stringify(this.items))
            : this.items;
      },
      deep: true,
    },
  },
  mounted() {
    // const input = this.$refs.reference.$el.querySelector("input");
    // this.initialInputHeight = input.getBoundingClientRect().height;
    // setTimeout(() => {
    //   // this.inputWidth = this.$refs?.reference?.$el.getBoundingClientRect().width;
    //   this.inputWidth = input.getBoundingClientRect().width;
    //   this.resetInputHeight();
    // }, 0)
    this.resetInputHeight()
    this.resetInputWidth()
    window.addEventListener("resize", () => {
      this.resetInputHeight();
    });
  },
  methods: {
    resetInputHeight() {
      setTimeout(() => {
        if (!this.$refs.reference) return;
        let inputChildNodes = this.$refs.reference.$el.childNodes;
        let input = [].filter.call(
          inputChildNodes,
          (item) => item.tagName === "INPUT"
        )[0];
        const tags = this.$refs.tags;
        if(tags && tags.getBoundingClientRect().height == 0) {
          return
        }
        const tagsHeight = tags
          ? Math.round(tags.getBoundingClientRect().height)
          : 0;
        const sizeInMap = this.initialInputHeight || 32;
        input.style.height =
          this.items == null || this.items.length === 0
            ? sizeInMap + "px"
            : Math.max(
                tags ? tagsHeight + (tagsHeight > sizeInMap ? 6 : 0) : 0,
                sizeInMap
              ) + "px";
      }, 0);
    },
    resetInputWidth() {
      if (!this.$refs.reference) return;
      const input = this.$refs.reference.$el.querySelector("input");
      setTimeout(() => {
        this.inputWidth = input.getBoundingClientRect().width;
      }, 0)
    },
    deleteTag(event, tag) {
      if (this.multiple) {
        const index = this.getItems.findIndex(
          (item) => item[this.paramKey] === tag[this.paramKey]
        );
        const delItem = this.seriItems[index];
        this.seriItems.splice(index, 1);
        this.$emit("closeItem", delItem);
      } else {
        this.$emit("closeItem", this.seriItems);
        this.seriItems = null;
      }
      event.stopPropagation();
    },
    clickItem(event, item) {
      this.$emit("clickItem", item, event);
    },
    valid(item){
      if(this.clickable == false){
        return false;
      }
      if(this.validate != null){
        return this.validate(item);
      }
      return true;
    }
  },
};
</script>
<style lang="scss" scoped>
.clear-input {
  width: 100%;
  .tag-item {
    // display: inline-block;
    display: flex;
    padding-left: 8px;
    padding-right: 8px;
    // margin-left: 6px;
    // width: 95%;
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
      // max-width: 60%;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tag-item-text-wrong {
      display: inline-block;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      height: 100%;
      vertical-align: middle;
      cursor: pointer;
      white-space: pre;
      // max-width: 60%;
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
    ::v-deep {
      .el-input__inner[readonly] {
        background: var(--reference-input-readonly-bg);
      }
    }
  }
}
</style>
