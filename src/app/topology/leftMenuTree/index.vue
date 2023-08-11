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
      <el-tree
        class="filter-tree"
        :data="treeData"
        default-expand-all
        :filter-node-method="filterNode"
        ref="tree"
      >
      </el-tree>
    </div>

    <AddTreeNodeVue ref="AddTreeNode" @getNewName="createTreeNode" />
    <!-- <button @click="addNode">Add Node</button> -->
  </div>
</template>

<script>
import { addCategory, getCategoryTree, addTopology } from "@/api/topology";
import AddTreeNodeVue from "../topoComps/AddTreeNode.vue";

export default {
  components: {
    AddTreeNodeVue,
  },
  data() {
    return {
      inputTreeVal: "",
      filterText: "",
      treeData: [
        {
          id: 1,
          label: "一级 1",
          children: [
            {
              id: 4,
              label: "二级 1-1",
              children: [
                {
                  id: 9,
                  label: "三级 1-1-1",
                },
                {
                  id: 10,
                  label: "三级 1-1-2",
                },
              ],
            },
          ],
        },
        {
          id: 2,
          label: "一级 2",
          children: [
            {
              id: 5,
              label: "二级 2-1",
            },
            {
              id: 6,
              label: "二级 2-2",
            },
          ],
        },
        {
          id: 3,
          label: "一级 3",
          children: [
            {
              id: 7,
              label: "二级 3-1",
            },
            {
              id: 8,
              label: "二级 3-2",
            },
          ],
        },
      ],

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
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    // addNode() {
    //   var node = new TreeNode({ name: "new node", isLeaf: false });
    //   if (!this.treeData.children) {
    //     this.treeData.children = [];
    //   }
    //   this.treeData.addChildren(node);
    // },

    getCategoryTree() {
      getCategoryTree().then((res) => {
        const renderTreeData = this.transformServerData(res.data);
        this.treeData = new Tree(renderTreeData);
      });
    },

    openNameDialog(type) {
      this.$refs["AddTreeNode"].toggleVisible(type);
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
