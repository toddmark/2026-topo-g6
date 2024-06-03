<template>
  <div class="hite-cascader">
    <hite-input
      v-if="disabled === true && value === 'Resource'"
      :value="'资源'"
      :readonly="true"
    ></hite-input>
    <el-cascader-panel
      v-if="panelMode && !(disabled === true && value === 'Resource')"
      ref="casc"
      v-model="casValue"
      :options="options"
      :disabled="disabled"
      :root="root"
      :placeholder="placeholder"
      clearable
      :readonly="readonly"
      :props="{
        checkStrictly: true,
        emitPath: false,
        expandTrigger: 'hover',
        value: 'name',
        label: 'label',
        multiple: multiple,
      }"
      :show-all-levels="false"
      @change="changeHandle"
      @expand-change="expandChange"
    >
      <slot></slot>
    </el-cascader-panel>
    <el-cascader
      v-if="!panelMode && !(disabled === true && value === 'Resource')"
      ref="casc"
      v-model="casValue"
      :options="options"
      :disabled="disabled"
      :root="root"
      :placeholder="placeholder"
      clearable
      :readonly="readonly"
      :props="{
        checkStrictly: true,
        emitPath: false,
        expandTrigger: 'hover',
        value: 'name',
        label: 'label',
        multiple: multiple,
      }"
      :show-all-levels="false"
      @change="changeHandle"
    >
      <slot></slot>
    </el-cascader>
  </div>
</template>


<script>
export default {
  name: "hite-cascader",
  props: {
    clearable: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    placeholder: {
      type: String,
      default: "",
    },
    value: {
      type: [String, Array],
      default: "",
    },
    root: {
      type: String,
      default: "",
    },
    ignore: {
      type: String,
      default: "",
    },
    childFilter: {
      // 配置了此属性，只显示节点下对应的节点列表
      type: String,
      default: null,
    },
    showRoot: {
      type: Boolean,
      default: false,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    panelMode: {
      type: Boolean,
      default: false,
    },
    checkedChildren: { // 选择节点，是否自动选择子孙节点
      type: Boolean,
      default: false,
    },
    disabledAbstraction: { // abstraction为0的节点是否disabled
      type: Boolean,
      default: false,
    },
    hideHiddenNode: { // 资源类型是隐藏的节点，是否隐藏
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      casValue: "",
      options: [],
    };
  },
  watch: {
    value: {
      handler(val) {
        this.casValue = val;
      },
      immediate: true,
    },
    root: {
      handler(val) {
        this.getData();
      },
      immediate: true,
    },
  },
  created() {},
  mounted() {},
  methods: {
    checkChildren(nodeList) {
      nodeList.map((checkedNode) => {
        if (checkedNode.children.length > 0) {
          this.checkChildren(checkedNode.children);
        }
        checkedNode.children.map((child) => {
          child.checked = true;
        });
      });
    },

    expandChange(node) {
      const dom = this.$refs["casc"].$el;
      const getCheckedNodes = this.$refs["casc"].getCheckedNodes();
      const lastChoice = node.at(-1);
      const checkedValue = getCheckedNodes.map((item) => item.value);
      if (checkedValue.includes(lastChoice)) {
        this.$nextTick(() => {
          const menulist = dom.getElementsByClassName("el-cascader-menu");
          let choiceLength = checkedValue.includes(node.at(0)) ? 2 : 1;
          Array.from(menulist).map((item, index) => {
            const menuItem = item.getElementsByClassName('el-checkbox__input');
            if(index >= menulist.length - choiceLength && index !== 0) {
              Array.from(menuItem).map((itemCheck, index) => {
                itemCheck.classList.add("is-disabled");
                itemCheck.parentElement.style.pointerEvents="none";
              })
            }
          })
        });
      } else {
        // console.log("out");
      }
    },

    changeHandle(val) {
      const getCheckedNodes = this.$refs["casc"].getCheckedNodes();
      console.log("🚀 ~ changeHandle ~ getCheckedNodes:", getCheckedNodes.length)

      this.multiple && this.checkedChildren && this.checkChildren(getCheckedNodes);

      if (!this.multiple) this.$refs.casc.dropDownVisible = false;
      this.$emit("input", val);
      let meta = this.__getMetaClass(val);
      this.$emit("change", val);
    },

    getData() {
      let rt = this.root == "" ? "Resource" : this.root;
      // console.log(rt);
      let res = this.__getMetaClass(rt);
      this.options.splice(0, this.options.length);

      if (res && res.children && res.children.length > 0) {
        if (this.childFilter != null && this.childFilter != "") {
          const childFilterArr = this.childFilter
            .split(",")
            .map((filter) => filter.trim());
          res.children = res.children.filter((child) =>
            childFilterArr.includes(child.name)
          );
          if(this.hideHiddenNode) {
            res.children = res.children.filter((child) =>
              !child.settings || !child.settings.hidden
            );
          }
        }
        // console.log('res.children:', res.children);
        this.options.push(
          ...this.getTreeData(res.children, "," + this.ignore + ",")
        );
        console.log('this.options:', this.options);
      }
    },

    //需要去循环封装好的数据，将没有值的children设置为undefined，这样就可以解决显示"没有数据"的问题
    getTreeData(data, ignore) {
      let res = [];
      for (var i = 0; i < data.length; i++) {
        if(ignore.indexOf("," + data[i].name + ",") >= 0 || this.hideHiddenNode && (data[i].settings && data[i].settings.hidden)) {
          continue
        }
        if(this.disabledAbstraction && data[i].abstraction == '1') {
          this.$set(data[i], 'disabled', true)
        }
        if (!data[i].children || data[i].children.length < 1) {
          data[i].children = undefined;
        } else {
          data[i].children = this.getTreeData(data[i].children, ignore);
        }
        res.push(data[i]);
      }
      return res;
    },
  },
};
</script>

<style lang="scss">
.el-cascader-panel {
  position: relative;
  overflow: hidden;
  .disable-maker {
    background: #666;
    position: absolute;
    left: 180px;
    top: 0;
    z-index: 999;
    width: 100%;
    height: 100%;
    opacity: 0.3;
    cursor: not-allowed;
  }
}
</style>
