<template>
  <div class="el-select clear-input">
    <div
      class="el-select__tags"
      ref="tags"
      :style="{ width: inputWidth + 'px' }"
    >
      <span>
        <template v-if="getItems.length > 0">
          <div class="tag-item" v-for="item in getItems" :key="item[paramKey]">
            <template v-if="checkPermission(item, paramLabel)">
              <span :title="item[paramLabel]" :class="valid(item)? 'tag-item-text':'tag-item-text-wrong'" @click="clickItem($event, item)">{{
                item[paramLabel]
              }}</span>
              <span
                class="close-tag"
                v-if="!readonly && closable"
                @click="deleteTag($event, item)"
              >
                <i class="el-input__icon el-icon-circle-close"></i>
              </span>
            </template>
            <template v-else>
              <span :title="item[paramLabel]" class="tag-item-text-no-link">{{
                item[paramLabel]
              }}</span>
            </template>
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
    closable: {
      type: Boolean,
      default: true,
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
      resizeObserver:null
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
    this.resetInputHeight()
    if (!this.resizeObserver) {
      this.resizeObserver = new ResizeObserver(items => {
        items.forEach(() => {
          this.resetInputHeight()
        })
      });
      this.$nextTick(() => {
        if (!this.$refs.reference) return;
        let inputChildNodes = this.$refs.reference.$el.childNodes;
        let input = [].filter.call(inputChildNodes, (item) => item.tagName === "INPUT")[0]
        this.resizeObserver.observe(this.$refs.tags);
        this.resizeObserver.observe(input);
      })
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  },
  methods: {
    resetInputHeight() {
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
      input.style.height = this.items == null || this.items.length === 0? sizeInMap + "px": Math.max(tags ? tagsHeight + (tagsHeight > sizeInMap ? 6 : 0) : 0, sizeInMap) + "px";
      this.inputWidth = input.getBoundingClientRect().width;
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
      if(this.clickable) {
        this.$emit("clickItem", item, event);
      }
    },
    valid(item){
      if(this.clickable == false){
        return false;
      }
      if(this.validate != null){
        return this.validate(item);
      }
      return true;
    },
    checkPermission(item, paramLabel){
      const userPermission = this.$store.state.user.userInfo.permissions;
      let valid = true;
      // 当 item 的 metaClass 不为空时，才需要校验资源查看权限
      if (item.metaClass != null && item.metaClass != ""){
        // 资源管理详情菜单
        const viewPermission = `resource:resource:view`
        return userPermission.includes(viewPermission);
      }
      return valid;
    },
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
      // cursor: pointer;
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
  }
}
</style>
