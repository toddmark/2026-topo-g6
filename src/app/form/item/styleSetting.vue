<template>
  <div class="style-setting">
    <el-dropdown @command="addKey">
      <div class="add-btn"><span style="margin-right: 5px;">+</span><span>新增样式</span></div>
      <el-dropdown-menu slot="dropdown" class="style-setting-dropdown">
        <template v-for="(st, index) in supportedStyles">
          <el-dropdown-item :key="index" :command="st">{{st}}</el-dropdown-item>
        </template>
      </el-dropdown-menu>
    </el-dropdown>
    <div class="style-main">
      <div class="style-item" v-for="(key, index) in keys" :key="key">
        <div class="style-name">{{ key }}</div>
        <div class="style-value">
          <el-input v-model="currentValue[key]"></el-input>
          <svg-icon
            icon-class="delete"
            class-name="delete"
            style="width: 20px; height: 20px; margin-left: 4px;"
            @click="deleteKey(key)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {}
  },
  data() {
    return {
      currentValue: null,
      keys: [],
      tempKey: "",
      supportedStyles: ["width", "height", "float", "clear", "margin", "padding", "font-size", "font-style", "font-weight", "font-variant", 
      "line-height", "background-color", "background-image", "background-repeat", "background-attachment", "background-position",
      "letter-spacing", "text-align", "text-indent", "vertical-align",
      "border-style", "border-width", "border-color", "padding-top", "padding-right", "padding-bottom", "padding-left"]
    };
  },
  created() {
  },
  watch: {
    value: {
      handler(val) {
        if (val == null) {
          this.currentValue = {};
        } else {
          this.currentValue = val;
        }
      },
      immediate: true
    },
    currentValue: {
      handler(val) {
        this.keys = Object.keys(val);
        this.$emit("change", val);
        this.$forceUpdate();
      },
    }
  },
  components: {},
  methods: {
    addKey(key) {
      this.$set(this.currentValue, key, "");
    },
    deleteKey(key) {
      this.$delete(this.currentValue, key);
    },
  },
  computed: {
  }
};
</script>
<style lang="scss">
  .style-setting {
    .add-btn {
      height: 22px;
      font-size: 14px;
      font-weight: 400;
      margin-bottom: 8px;
      color: #39ADFF;
      line-height: 22px;
      cursor: pointer;
    }
    .style-main {
      .style-item {
        display: flex;
        &:nth-child(n + 2) {
          margin-top: 4px;
        }
        .style-name {
          height: 32px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          line-height: 32px;
          margin-right: 4px;
        }
        .style-value {
          flex: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
      }
    }
  }
</style>
<style lang="scss" scoped>
.style-setting-dropdown {
  width: 240px;
  padding: 8px 0px;
  background: #21242C;
  box-shadow: 0px 0px 6px 0px rgba(0,0,0,0.2);
  border-radius: 4px 4px 4px 4px;
  border: 1px solid #495778;
  .el-dropdown-menu__item {
    height: 32px;
    padding: 0px 24px;
    font-size: 14px;
    font-weight: 400;
    color: #FFFFFF;
    line-height: 32px;
    padding: 0 24px;
    &:not(.is-disabled):hover, &:focus {
      background-color: #3A3F4F;
      // color: #46a6ff;
    }
  }
  ::v-deep .popper__arrow {
    display: none;
  }
}
</style>
