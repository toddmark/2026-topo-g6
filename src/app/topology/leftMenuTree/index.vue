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
          <li class="menu-item">
            <svg class="hite-iconfont">
              <use xlink:href="#icon-wenjianjia"></use>
            </svg>
            新建文件夹
          </li>
          <li class="menu-item">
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
        <span>
          {{ slotProps.model.name }}
          <!-- <span class="muted">#{{ slotProps.model.id.toString().substring(0,3) }}</span> -->
        </span>
      </template>
      <span class="icon" slot="addTreeNodeIcon">📂</span>
      <span class="icon" slot="addLeafNodeIcon">＋</span>
      <span class="icon" slot="editNodeIcon">📃</span>
      <span class="icon" slot="delNodeIcon">✂️</span>
    </vue-tree-list>
    <button @click="getNewTree">Get new tree</button>
    <button @click="addNode">Add Node</button>
    <pre>
      {{ newTree }}
    </pre>
  </div>
</template>

<script>
import { VueTreeList, Tree, TreeNode } from "vue-tree-list";
export default {
  components: {
    VueTreeList,
  },
  data() {
    return {
      newTree: {},
      inputTreeVal: "",
      treeData: new Tree([
        {
          name: "网络拓扑图",
          id: 1,
          pid: 0,
          dragDisabled: true,
          addTreeNodeDisabled: true,
          addLeafNodeDisabled: true,
          editNodeDisabled: true,
          delNodeDisabled: true,
          children: [
            {
              name: "Node 1-2",
              id: 2,
              isLeaf: true,
              pid: 1,
            },
          ],
        },
        {
          name: "平庄煤矿一厂",
          id: 3,
          pid: 0,
        },
        {
          name: "Node 3",
          id: 4,
          pid: 0,
        },
        {
          name: "testnode",
          id: 5,
          pid: 0,
        },
      ]),
    };
  },
  methods: {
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
      console.log(params);
    },

    addNode() {
      var node = new TreeNode({ name: "new node", isLeaf: false });
      if (!this.treeData.children) {
        this.treeData.children = [];
      }
      this.treeData.addChildren(node);
    },

    getNewTree() {
      function _dfs(oldNode, level) {
        var newNode = {};

        newNode.level = level;
        for (var k in oldNode) {
          if (k !== "children" && k !== "parent") {
            newNode[k] = oldNode[k];
          }
        }

        if (oldNode.children && oldNode.children.length > 0) {
          newNode.children = [];
          level += 1;
          for (var i = 0, len = oldNode.children.length; i < len; i++) {
            newNode.children.push(_dfs(oldNode.children[i], level));
          }
        }
        return newNode;
      }

      this.newTree = _dfs(this.treeData, 0);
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
      line-height: 35px;
      &.vtl-active {
        z-index: 1;
      }
      &:hover {
        background: #cde2f8;
      }
    }
    .vtl-node-content {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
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
