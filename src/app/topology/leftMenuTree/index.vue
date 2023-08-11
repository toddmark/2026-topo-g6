<template>
  <div class="tree-menu">
    <div>
      <el-input
        class="tree-search"
        placeholder="关键字查询"
        suffix-icon="el-icon-search"
        v-model="inputTreeVal"
      >
      </el-input>
      <el-popover placement="bottom-start" width="126" trigger="hover">
        <ul class="popover-menu">
          <li @click="openNameDialog('类目')" class="menu-item">
            <svg class="hite-iconfont">
              <use xlink:href="#icon-wenjianjia"></use>
            </svg>
            新建文件夹
          </li>
          <li @click="openNameDialog('拓扑图')" class="menu-item">
            <svg class="hite-iconfont">
              <use xlink:href="#icon-tu"></use>
            </svg>
            新建拓扑图
          </li>
        </ul>
        <span class="add-operate-icon" slot="reference">
          <svg class="hite-iconfont" aria-hidden="true">
            <use xlink:href="#icon-tuoputu"></use>
          </svg>
        </span>
      </el-popover>
    </div>
    <vue-tree-list
      class="left-tree-list"
      @click="onClick"
      @change-name="onChangeName"
      @delete-node="onDel"
      @add-node="onAddNode"
      :model="treeData"
      default-tree-node-name="自定义"
      default-leaf-node-name="自定义拓扑图"
      v-bind:default-expanded="false"
    >
      <template v-slot:leafNameDisplay="slotProps">
        <span
          class="label"
          :ref="`RefTreeNode${slotProps.model.renderId}`"
          >{{ slotProps.model.name }}</span
        >
        <span class="operate">
          <span @click="treeNodeClick('add')" class="item-ope">
            <svg class="hite-iconfont" aria-hidden="true">
              <use xlink:href="#icon-xinjian"></use>
            </svg>
          </span>
          <span @click="treeNodeClick('more')" class="item-ope">
            <svg class="hite-iconfont" aria-hidden="true">
              <use xlink:href="#icon-gengduo"></use>
            </svg>
          </span>
        </span>
      </template>
      <span class="icon" slot="treeNodeIcon">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-wenjianjia"></use>
        </svg>
      </span>

      <span class="icon" slot="leafNodeIcon">
        <svg class="hite-iconfont" aria-hidden="true">
          <use xlink:href="#icon-tu"></use>
        </svg>
      </span>
      <!-- <span class="icon" slot="addTreeNodeIcon">📂</span>
      <span class="icon" slot="addLeafNodeIcon">＋</span>
      <span class="icon" slot="editNodeIcon">📃</span>
      <span class="icon" slot="delNodeIcon">✂️</span> -->
    </vue-tree-list>
    <AddTreeNodeVue ref="AddTreeNode" @getNewName="createTreeNode" />
    <!-- <button @click="addNode">Add Node</button> -->
  </div>
</template>

<script>
import { VueTreeList, Tree, TreeNode } from "vue-tree-list";
import { addCategory, getCategoryTree, addTopology } from "@/api/topology";
import AddTreeNodeVue from "../topoComps/AddTreeNode.vue";

export default {
  components: {
    VueTreeList,
    AddTreeNodeVue,
  },
  data() {
    return {
      inputTreeVal: "",
      currentTreeId: -1,
      RefTreNode: null,
      treeData: new Tree({name: "",}),
      title: "",
    };
  },
  watch: {
    currentTreeId(newVal) {
      this.toggleClassNameForCorrectDom(
        this.$refs[`RefTreeNode${newVal}`],
        "current-node"
      );
    },
  },
  mounted() {
    this.getCategoryTree();

    // *test code, simulate other component lint to, such as $route.query
    // this.currentTreeId = 1;
  },
  methods: {
    // 因为 category 和 topology id 有可能重复，需要加上 leaf 区分
    generateRefCurrentId(params) {
      return (
        params.id +
        "Leaf-" +
        params.isLeaf.toString() +
        params.label.substring(0, 3)
      );
    },
    toggleClassNameForCorrectDom(ref, className) {
      // *由于使用了 vue-tree-list 没有提供相关渲染足够灵活的slot，所以需要处理真正希望添加的节点
      try {
        const targetNode = ref?.parentElement?.parentElement;
        if (!targetNode) {
          return;
        }
        if (!targetNode.classList.contains("vtl-node-main")) {
          console.error(new Error("注意，左侧树添加了不恰当的节点类名"));
        }
        const getTreeRefs = Object.keys(this.$refs).filter(
          (item) => this.$refs[item] && item.includes("RefTreeNode")
        );
        getTreeRefs.forEach((item) => {
          // *移除其他包含 current-node 类(其实这里如果能缓存上一次的节点，直接移除上次节点就行，因为没有缓存，就对全部其他节点处理)
          this.$refs[item]?.parentElement.parentElement.classList.remove(
            className
          );
        });
        targetNode.classList.add(className);
      } catch (error) {
        console.error(error);
      }
    },
    onDel(node) {
      console.log(node);
      node.remove();
    },

    onChangeName(params) {
      console.log(params);
    },

    onAddNode(params) {
      console.log(params);
    },

    onClick(params) {
      this.toggleClassNameForCorrectDom(
        this.$refs[`RefTreeNode${params.renderId}`],
        "current-node"
      );
      this.currentTreeId = params.renderId;
    },

    // addNode() {
    //   var node = new TreeNode({ name: "new node", isLeaf: false });
    //   if (!this.treeData.children) {
    //     this.treeData.children = [];
    //   }
    //   this.treeData.addChildren(node);
    // },

    transformServerData(treeData) {
      function recurse(array) {
        let tempArr = [];
        array.forEach((item) => {
          const newItem = {
            ...item,
            renderId: `${item.id}-isLeaf-${item.isLeaf}`,
          };
          newItem.name = item.label;
          if (item.children && item.children.length > 0) {
            newItem.children = recurse(item.children);
          }
          tempArr.push(newItem);
        });
        return tempArr;
      }
      return recurse(treeData);
    },

    getCategoryTree() {
      getCategoryTree().then((res) => {
        const renderTreeData = this.transformServerData(res.data);
        this.treeData = new Tree(renderTreeData);
      });
    },

    openNameDialog(type) {
      this.$refs["AddTreeNode"].toggleVisible(type);
    },

    treeNodeClick(type) {
      if (type === "add") {
        alert("add is coming");
      }
      if (type === "more") {
        alert("more is coming");
      }
    },

    createTreeNode(name, type) {
      console.log("🚀 ~ createTreeNode ~ type:", type);
      if (type === "类目") {
        addCategory({ label: name, parentId: 0, sort: 0 }).then((res) => {
          if (res.data === null) {
            this.$message.error(res.message);
            return;
          }
          this.getCategoryTree();
        });
      }
      if (type === "拓扑图") {
        addTopology({ label: name, categoryId: 0, sort: 0 }).then((res) => {
          if (res.data === null) {
            this.$message.error(res.message);
            return;
          }
          this.getCategoryTree();
        });
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.tree-menu {
  margin: 8px 16px;
  width: 260px;

  .tree-search {
    width: 212px;
    margin-bottom: 8px;
  }
  .add-operate-icon {
    float: right;
    padding: 2px;
    border: 1px solid #d9d9d9;
    margin-right: 8px;
    width: 32px;
    height: 32px;
    text-align: center;
    line-height: 32px;
    cursor: pointer;
  }
}
.popover-menu {
  margin: 0;
  padding: 0;
  cursor: pointer;
  .menu-item {
    margin: 2px;
    padding-left: 12px;
    height: 34px;
    line-height: 34px;
    &:hover {
      background: #cde2f8;
    }
    .hite-iconfont {
      width: 14px;
      height: 14px;
    }
  }
}
</style>

<style lang="scss">
.left-tree-list {
  .vtl {
    position: relative;
    background: var(--main-content-bg-color);
    // background: var(--menu-bg);
    // color: var(--menu-text);
    cursor: pointer;
    .vtl-node-main {
      position: relative;
      height: 35px;
      &.vtl-active {
        z-index: 1;
      }
      &:hover {
        background: #cde2f8;
      }
      &.current-node {
        background: #cde2f8;
      }
      .vtl-operation {
        // 不要库自带的操作栏
        opacity: 0;
        width: 0;
        height: 0;
        overflow: hidden;
      }
      .icon {
        display: inline-block;
        width: 16px;
        height: 16px;
        vertical-align: super;
        margin-right: 4px;
      }
      // .vtl-icon-caret-right:before {
      //   content: "";
      //   display: block;
      //   width: 0;
      //   height: 0;
      //   border-top: 5px solid transparent;
      //   border-bottom: 5px solid transparent;
      //   border-left: 5px solid #C0C4CC;
      // }
    }
    .vtl-node-content {
      position: relative;
      width: 220px;
      .label {
        display: inline-block;
        width: 80%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 14px;
      }
      .operate {
        position: absolute;
        right: 0;
        .item-ope {
          display: inline-block;
          width: 16px;
          height: 16px;
        }
      }
    }
  }
  .vtl-border.vtl-up {
    height: 5px;
    position: absolute;
    width: 100%;
  }
  .vtl-operation {
    position: absolute;
    right: 0;
  }
}
.el-popover {
  padding: 2px;
  min-width: 126px;
}
</style>
