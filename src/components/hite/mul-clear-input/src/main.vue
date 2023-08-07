<template>
  <div class="el-select clear-input">
    <div class="el-select__tags" ref="tags" :style="{ 'max-width': inputWidth - 32 + 'px', width: '100%' }">
      <span>
        <template v-if="getItems.length > 0">
          <el-tag
            v-for="item in getItems" 
            :key="item[paramKey]"
            :closable="!readonly"
            type="info"
            @close="deleteTag($event, item)"
            @click="clickItem($event, item)"
            disable-transitions>
            <span class="el-select__tags-text">{{ item[paramLabel] }}</span>
          </el-tag>
        </template>
      </span>
    </div>
    <el-input
      ref="reference"
      type="text"
      class="input-box"
      :placeholder="currPlaceHolder"
      :readonly="true">
      <template v-slot:append>
        <slot></slot>
      </template>
    </el-input>
  </div>
</template>

<script>
export default {
  name: "HiteMulClearInput",
  inheritAttrs: false,
  props: {
    items: {
      type: [Array, Object, Number, String],
    },
    paramKey: {
      type: String,
      default: 'id'
    },
    paramLabel: {
      type: String,
      default: 'name'
    },
    multiple: {
      type: Boolean,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    },
    placeholder: String
  },
  model: {},
  data() {
    return {
      inputWidth: 0,
      initialInputHeight: 0,
      seriItems: (this.multiple || (!this.multiple && typeof this.items == 'object'))? (this.items == null?  null: JSON.parse(JSON.stringify(this.items))): this.items
    };
  },
  computed: {
    currPlaceHolder() {
      if(this.getItems !=null && this.getItems.length > 0) {
        return ''
      } else {
        return this.placeholder
      }
    },
    getItems() {
      if(this.multiple) { // 多选
        console.log('this.seriItems:', this.seriItems);
        console.log('this.items:', this.items);
        if(this.items == null || this.items.length === 0) {
          return []
        }
        if(typeof this.items[0] == 'object') { // 数组每一项是对象类型
          return this.seriItems
        } else { // 数组每一项是基本类型
          return this.seriItems.map(item => ({
            [this.paramKey]: item,
            [this.paramLabel]: item
          }))
        }
      } else { // 单选
        if(this.seriItems != null && typeof this.seriItems == 'object') { // 是对象类型
          return this.seriItems[this.paramKey] != null && this.seriItems[this.paramKey] != ''? [this.seriItems]: []
        } else if(this.seriItems != null) { // 是基本类型
          return [{
            [this.paramKey]: this.seriItems,
            [this.paramLabel]: this.seriItems
          }]
        } else {
          return []
        }
      }
    }
  },
  watch: {
    items: {
      handler(newValue, oldValue) {
        this.resetInputHeight();
        this.seriItems = (this.multiple || (!this.multiple && typeof this.items == 'object'))? (this.items == null?  null: JSON.parse(JSON.stringify(this.items))): this.items
      },
      deep: true
    }
  },
  mounted() {
    const input = this.$refs.reference.$el.querySelector('input');
    this.initialInputHeight = input.getBoundingClientRect().height
    this.$nextTick(() => {
      this.inputWidth = this.$refs.reference.$el.getBoundingClientRect().width;
    })
    window.addEventListener('resize', () => {
      this.resetInputHeight()
    })
  },
  methods: {
    resetInputHeight() {
      this.$nextTick(() => {
        if (!this.$refs.reference) return;
        let inputChildNodes = this.$refs.reference.$el.childNodes;
        let input = [].filter.call(inputChildNodes, item => item.tagName === 'INPUT')[0];
        const tags = this.$refs.tags;
        const tagsHeight = tags ? Math.round(tags.getBoundingClientRect().height) : 0;
        const sizeInMap = this.initialInputHeight || 32;
        input.style.height = (this.items == null || this.items.length === 0)
          ? sizeInMap + 'px'
          : Math.max(
            tags ? (tagsHeight + (tagsHeight > sizeInMap ? 6 : 0)) : 0,
            sizeInMap
          ) + 'px';
      });
    },
    deleteTag(event, tag) {
      if(this.multiple) {
        const index = this.getItems.findIndex(item => item[this.paramKey] === tag[this.paramKey])
        const delItem = this.seriItems[index]
        this.seriItems.splice(index, 1)
        this.$emit('closeItem', delItem)
      } else {
        this.$emit('closeItem', this.seriItems)
        this.seriItems = null
      }
      event.stopPropagation();
    },
    clickItem(event, item) {
      this.$emit('clickItem', item, event)
    }
  },
};
</script>
<style lang="scss" scoped>
.clear-input {
  ::v-deep {
    .el-tag.el-tag--info {
      box-sizing: border-box;
      border-color: transparent;
      margin: 0;
      margin-left: 6px;
      padding-left: 8px;
      padding-right: 8px;
      height: 24px;
      line-height: 24px;
      background-color: #414654;
      display: flex;
      max-width: 100%;
      align-items: center;
      border-radius: 4px 4px 4px 4px;
      .el-select__tags-text {
        font-size: 14px;
        font-weight: 400;
        color: #39ADFF;
        line-height: 24px;
      }
      .el-icon-close {
        right: 0;
        top: 1px;
        margin-left: 6px;
      }
    }
  }
  .input-box {
    display: inline-table;
  }

}
</style>
