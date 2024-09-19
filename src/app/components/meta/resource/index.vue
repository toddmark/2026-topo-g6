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
      :clearable="clearable"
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
      :clearable="clearable"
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
import { filterNode } from "./util.js";

export default {
  name: "ResourceMeta",
  props: {
    clearable: {
      type: Boolean,
      default: true,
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
    checkedChildren: {
      // 选择节点，是否自动选择子孙节点
      type: Boolean,
      default: false,
    },
    // 是否只展示叶子节点
    onlyShowLeafNode: {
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
      lastCasValue: "",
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
    checkChildren(val) {
      const addOrMinus =
        val.length > this.lastCasValue.length ? "add" : "minus";
      let value = "";
      if (val.length > this.lastCasValue.length) {
        // add
        value = val.filter((item) => !this.lastCasValue.includes(item))[0];
      } else {
        // minus
        if(this.lastCasValue) {
          value = this.lastCasValue.filter((item) => !val.includes(item))[0];
        }
      }

      // 找到单击的节点树

      const findCurrentNode = (list) => {
        let node = null;
        if (list && list.length > 0) {
          list.forEach((item) => {
            if (item.value === value) {
              node = item;
            }
            if (!node) {
              if (item.children) {
                node = findCurrentNode(item.children);
              }
            }
          });
        }

        return node;
      };

      const vueCas = this.$refs["casc"];
      const clickNode = findCurrentNode(vueCas.store.nodes);

      const getCheckedNodes = this.$refs["casc"].getCheckedNodes();
      let checkedValue = getCheckedNodes.map((item) => item.value);
      if (clickNode && clickNode.value && clickNode.hasChildren) {
        const getAllChildName = clickNode.children.map((item) => item.name);
        const dom = this.$refs["casc"].$el;
        const nextMenu =
          dom.getElementsByClassName("el-cascader-menu")[clickNode.level];
        const nodes = nextMenu.getElementsByClassName("el-cascader-node");

        const getAllChild = (node, acc) => {
          const result = acc;
          result.push(node.value);
          if (node.hasChildren) {
            node.children.forEach((item) => {
              getAllChild(item, result);
            });
          }
          return result;
        };

        const allChildValue = getAllChild(clickNode, []);
        if (addOrMinus === "add") {
          // !not must handle because disabled
        } else {
          checkedValue = checkedValue.filter((item) => {
            return !allChildValue.includes(item);
          });
        }

        Array.from(nodes).map((item) => {
          const labelDom = item.getElementsByClassName("el-checkbox")[0];
          const spanDom = item.getElementsByClassName("el-checkbox__input")[0];
          if (addOrMinus === "add") {
            labelDom.classList.add("is-checked");
            labelDom.style.pointerEvents = "none";
            spanDom.classList.add("is-checked", "is-disabled");
          } else {
            labelDom.classList.remove("is-checked");
            labelDom.style.pointerEvents = "unset";
            spanDom.classList.remove("is-checked", "is-disabled");
          }
        });
      }

      return checkedValue;
    },

    expandChange(node) {
      const dom = this.$refs["casc"].$el;
      const getCheckedNodes = this.$refs["casc"].getCheckedNodes();
      const rootChecked = node.at(0);
      const checkedValue = getCheckedNodes.map((item) => item.value);

      if (
        checkedValue.includes(rootChecked) ||
        checkedValue.includes(node.at(-1))
      ) {
        this.$nextTick(() => {
          const menulist = dom.getElementsByClassName("el-cascader-menu");
          let choiceLength = checkedValue.includes(node.at(0)) ? 2 : 1;
          Array.from(menulist).map((item, index) => {
            const menuItem = item.getElementsByClassName("el-checkbox__input");
            if (index >= menulist.length - choiceLength && index !== 0) {
              Array.from(menuItem).map((itemCheck, index) => {
                itemCheck.classList.add("is-disabled", "is-checked");
                itemCheck.parentElement.style.pointerEvents = "none";
              });
            }
          });
        });
      }
    },

    changeHandle(val) {
      if (this.multiple && this.checkedChildren) {
        val = this.checkChildren(val);
      }

      if (!this.multiple) this.$refs.casc.dropDownVisible = false;
      this.$emit("input", val);
      let meta = this.__getMetaClass(val);
      this.$emit("change", val);
      this.lastCasValue = this.$refs["casc"]
        .getCheckedNodes()
        .map((item) => item.value);
    },

    getData() {
      let rt = this.root == "" ? "Resource" : this.root;
      // console.log(rt);
      let res = this.__getMetaClass(rt);
      res = JSON.parse(JSON.stringify(res)) // 此处的meta数据是从store中获取的，全局共享，不能直接修改
      this.options.splice(0, this.options.length);

      if (res && res.children && res.children.length > 0) {
        if (this.childFilter != null && this.childFilter != "") {
          const childFilterArr = this.childFilter
            .split(",")
            .map((filter) => filter.trim());
          const { onlyShowLeafNode } = this;
          const { filteredTree, firstLeafNode } = filterNode({
            tree: res.children,
            childFilterArr,
            onlyShowLeafNode,
          });

          res.children = filteredTree;

          this.$emit("after-filtered-tree", { filteredTree, firstLeafNode });
        }
        if(this.hideHiddenNode && res.settings.hidden) {
          res.children = []
        }
        this.options.push(
          ...this.getTreeData(res.children, "," + this.ignore + ",")
        );
      }
    },

    //需要去循环封装好的数据，将没有值的children设置为undefined，这样就可以解决显示"没有数据"的问题
    getTreeData(data, ignore) {
      let res = [];
      for (var i = 0; i < data.length; i++) {
        if(ignore.indexOf("," + data[i].name + ",") >= 0 || this.hideHiddenNode && (data[i].settings && data[i].settings.hidden)) {
          continue
          // data[i].children = []
          // //http://192.168.7.24:8585/browse/NMS2-4601
          // this.$set(data[i], 'disabled', true)
          // res.push(data[i]);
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
