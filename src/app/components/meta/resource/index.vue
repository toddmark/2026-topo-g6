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
      <template slot-scope="{ node, data }">
        <span>{{ data.label }}</span>
        <span>{{ calcCheckedDescendantNumber({ node, data }) }}</span>
      </template>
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
import { getArray } from "@/utils/index";
import {
  filterNode,
  checkChildren,
  calcLeafNumber,
  calcCheckedDescendantNumber,
} from "./utils/index.js";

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
    disabledAbstraction: {
      // abstraction为0的节点是否disabled
      type: Boolean,
      default: false,
    },
    hideHiddenNode: {
      // 资源类型是隐藏的节点，是否隐藏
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
    root: {
      handler(val) {
        this.getData();
      },
      immediate: true,
    },
    value: {
      handler(val) {
        this.casValue = val;

        // 记录当前选中，用于下次选中对比
        if (Array.isArray(val)) {
          this.lastCasValue = [...val];
        } else {
          this.lastCasValue = val;
        }
      },
      immediate: true,
    },
  },
  created() {},
  mounted() {},
  methods: {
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
      // 多选，选中节点时，同时选中子孙节点
      if (this.multiple && this.checkedChildren) {
        val = checkChildren({ val, vm: this });
      }

      if (!this.multiple) this.$refs.casc.dropDownVisible = false;
      this.$emit("input", val);
      this.$emit("change", val);
    },

    getData() {
      let rt = this.root == "" ? "Resource" : this.root;
      // console.log(rt);
      let res = this.__getMetaClass(rt);
      res = JSON.parse(JSON.stringify(res)); // 此处的meta数据是从store中获取的，全局共享，不能直接修改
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
        if (this.hideHiddenNode && res.settings.hidden) {
          res.children = [];
        }
        this.options.push(
          ...this.getTreeData(res.children, "," + this.ignore + ",")
        );

        calcLeafNumber({ children: this.options });
      }
    },

    //需要去循环封装好的数据，将没有值的children设置为undefined，这样就可以解决显示"没有数据"的问题
    getTreeData(data, ignore) {
      let res = [];
      for (var i = 0; i < data.length; i++) {
        if (
          ignore.indexOf("," + data[i].name + ",") >= 0 ||
          (this.hideHiddenNode && data[i].settings && data[i].settings.hidden)
        ) {
          continue;
          // data[i].children = []
          // //http://192.168.7.24:8585/browse/NMS2-4601
          // this.$set(data[i], 'disabled', true)
          // res.push(data[i]);
        }

        const dataItem = data[i];

        if (this.disabledAbstraction && dataItem.abstraction == "1") {
          this.$set(dataItem, "disabled", true);
        }
        if (!dataItem.children || dataItem.children.length < 1) {
          dataItem.children = undefined;
        } else {
          dataItem.children = this.getTreeData(dataItem.children, ignore);
        }

        res.push(dataItem);
      }
      return res;
    },

    calcCheckedDescendantNumber({ data }) {
      const hasChildren = getArray(data.children).length > 0;
      let checkedDescendantNumber = "";

      if (hasChildren && this.casValue) {
        // 当前节点是选中的
        if (this.casValue.includes(data.name)) {
          // 直接显示子节点数
          checkedDescendantNumber = data.leafNumber;
        } else {
          // 当前节点没有选中，那么计算选中节点数
          checkedDescendantNumber = calcCheckedDescendantNumber({
            data,
            casValue: this.casValue,
            root: this.options,
          });
        }
      }

      return checkedDescendantNumber;
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep {
  .el-cascader-panel {
    position: relative;
    overflow: hidden;
    &.is-bordered {
      border: 1px solid var(--basic-border-color);
    }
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
    .el-cascader-menu {
      .el-cascader-node {
        background: transparent;
      }
    }
  }
}
</style>
