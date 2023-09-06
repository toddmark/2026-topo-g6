<template>
  <div class="tree-menu-container">
    <div class="search-panel">
      <el-input
        class="tree-search"
        placeholder="关键字查询"
        suffix-icon="el-icon-search"
        v-model="filterText"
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
            <use xlink:href="#icon-tuoputu1"></use>
          </svg>
        </span>
      </el-popover>
    </div>
    <el-tree
      class="filter-tree"
      :data="treeData"
      default-expand-all
      :filter-node-method="filterNode"
      ref="tree"
      draggable
      highlight-current
      :allow-drop="allowDrop"
      @node-click="nodeClick"
      node-key="treeId"
      :current-node-key="`${currentId}-true`"
    >
      <span class="custom-tree-node" slot-scope="{ node, data }">
        <svg v-if="!data.isLeaf" class="hite-iconfont">
          <use xlink:href="#icon-wenjianjia"></use>
        </svg>
        <svg v-if="data.isLeaf" class="hite-iconfont">
          <use xlink:href="#icon-tu"></use>
        </svg>
        <span>{{ node.label }}</span>
        <span>
          <span @click.stop="operateClick('add', data)" class="item-ope">
            <svg class="hite-iconfont" aria-hidden="true">
              <use xlink:href="#icon-xinjian"></use>
            </svg>
          </span>
          <el-popover placement="bottom-start" trigger="hover">
            <span slot="reference" class="item-ope">
              <svg class="hite-iconfont" aria-hidden="true">
                <use xlink:href="#icon-gengduo"></use>
              </svg>
            </span>
            <ul class="popover-operate">
              <li @click="operateClick('rename', data)" class="pop-item">
                重命名
              </li>
              <li @click="operateClick('copy', data)" class="pop-item">
                复制拓扑图
              </li>
              <li @click="operateClick('delete', data)" class="pop-item">
                删除拓扑图
              </li>
            </ul>
          </el-popover>
        </span>
      </span>
    </el-tree>

    <AddTreeNodeVue ref="AddTreeNode" @createTreeNode="createTreeNode" />
    <!-- <button @click="addNode">Add Node</button> -->
  </div>
</template>

<script>
import {
  getCategoryTree,
  addCategory,
  deleteCategory,
  editCategory,
  addTopology,
  deleteTopology,
  editTopology,
} from "@/api/topology";
import AddTreeNodeVue from "../childComps/AddTreeNode.vue";
import { Dropdown } from "element-ui";

export default {
  components: {
    AddTreeNodeVue,
  },
  data() {
    return {
      filterText: "",
      treeData: [],
      title: "",
      currentId: window.localStorage.getItem("currentTopoId"),
      editNode: null,
    };
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  mounted() {
    this.getCategoryTree();

    // *test code, simulate other component lint to, such as $route.query
    // this.currentTreeId = 1;
  },
  methods: {
    allowDrop(draggingNode, dropNode, type) {
      const { isLeaf } = dropNode.data;
      // 拓扑图不可作为目录添加子节点
      return !isLeaf;
    },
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
        this.treeData = res.data.map((item) => ({
          ...item,
          treeId: `${item.id}-${item.isLeaf}`,
        }));
      });
    },

    openNameDialog(type, data = null) {
      this.$refs["AddTreeNode"].toggleVisible(type, data);
    },

    createTreeNode(name, type, isEdit) {
      if (type === "类目") {
        if (isEdit) {
          editCategory({ ...this.editNode, label: name }).then((res) => {
            this.getCategoryTree();
          });
        } else {
          addCategory({ label: name, parentId: 0, sort: 0 }).then((res) => {
            if (res.data === null) {
              this.$message.error(res.message);
              return;
            }
            this.getCategoryTree();
          });
        }
      }
      if (type === "拓扑图") {
        if (isEdit) {
          editTopology({ ...this.editNode, label: name }).then((res) => {
            this.getCategoryTree();
          });
        } else {
          addTopology({ label: name, categoryId: 0, sort: 0 }).then((res) => {
            if (res.data === null) {
              this.$message.error(res.message);
              return;
            }
            this.getCategoryTree();
          });
        }
      }
    },
    operateClick(type, data) {
      switch (type) {
        case "add":
          this.clickAdd(data);
          break;
        case "rename":
          this.clickRename(data);
          break;
        case "copy":
          this.clickCopy(data);
          break;
        case "delete":
          this.clickDelete(data);
          break;
      }
    },
    clickAdd(data) {
      if (data.isLeaf) {
        this.openNameDialog("拓扑图");
      } else {
        this.openNameDialog("类目");
      }
    },
    clickRename(data) {
      this.editNode = data;
      if (data.isLeaf) {
        this.openNameDialog("拓扑图", data);
      } else {
        this.openNameDialog("类目", data);
      }
    },
    clickCopy(data) {
      console.log('copy',data);
      if (data.isLeaf) {
      } else {
      }
    },
    clickDelete(data) {
      this.$confirm("此操作将永久删除, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        // 删除拓扑图
        if (data.isLeaf) {
          deleteTopology([data.id]).then((res) => {
            this.getCategoryTree();
            this.$message({
              type: "success",
              message: "删除成功!",
            });
          });
        } else {
          // 删除类目
          deleteCategory([data.id]).then((res) => {
            this.getCategoryTree();
            this.$message({
              type: "success",
              message: "删除成功!",
            });
          });
        }
      });
    },
    nodeClick(data, node, tree) {
      if (data.isLeaf) {
        this.$emit("changeCurrentTopo", data.id);
        window.localStorage.setItem("currentTopoId", data.id);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.tree-menu-container {
  padding-left: 16px;
  padding-top: 8px;
  width: 280px;
  flex-shrink: 0;
  // border-right: 1px solid #d9d9d9;
  border-right: 1px solid var(--leftside-body-border-color);
  height: 100vh;
  background-color: var(--main-content-bg-color);
  .search-panel {
    width: 100%;
  }
  .tree-search {
    width: 212px;
    margin-bottom: 8px;
  }
  .hite-iconfont {
    width: 18px;
    height: 18px;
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
    .hite-iconfont {
      width: 22px;
      height: 22px;
    }
  }
  .item-ope {
    display: inline-block;
    position: relative;
    top: 2px;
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
      width: 18px;
      height: 18px;
      vertical-align: text-bottom;
    }
  }
}
</style>

<style lang="scss">
.left-tree-list {
}
.el-popover {
  padding: 2px;
  min-width: 126px;
}
.popover-operate {
  margin: 0;
  padding: 0;
  .pop-item {
    margin: 0;
    padding: 0;
    padding-left: 12px;
    width: 126px;
    height: 34px;
    line-height: 34px;
    cursor: pointer;
    &:hover {
      background: rgba(20, 123, 244, 0.2);
      color: #46a0fc;
    }
  }
}
</style>
