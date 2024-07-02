<template>
  <div class="tree-container">
    <div class="search-wrapper">
      <hite-input
        placeholder="关键字查询"
        v-model="filterText"
        class="search-input"
      >
        <div class="search-suffix" slot="suffix">
          <i
            class="iconfont"
            style="
              width: 14px;
              height: 14px;
              opacity: 0.6;
              filter: alpha(opacity=60);
            "
            :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'"
            >&#xe683;</i
          >
        </div>
      </hite-input>
    </div>
    <div class="tree-wrapper">
      <hite-tree
        class="filter-tree"
        node-key="id"
        default-expand-all
        ref="tree"
        :data="treeData"
        :props="defaultProps"
        :highlight-current="true"
        :expand-on-click-node="false"
        :filter-node-method="
          (value, data, node) =>
            this.$filterNode(value, data, node, defaultProps.label)
        "
        :render-content="renderContent"
        @node-click="handleNodeClick"
      >
      </hite-tree>
    </div>
  </div>
</template>
<script>
import service from "@/api/kb/kbSetting/kbType/kbTypeService";
import { getArray, getObject } from "@/utils";
import { levelOrderTraversal } from "@/utils/tree";
import { getTreeIds } from "./util";

export default {
  data() {
    return {
      filterText: "",
      treeData: [],
      defaultProps: {
        children: "children",
        label: "label",
      },
    };
  },
  props: {
    nodeClick: {
      type: Function,
    },
    nodeId: {
      default: null,
    },
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  methods: {
    reload(selectedData) {
      this.getData().then(() => {
        selectedData = getObject(selectedData);
        // id在树中是否存在
        let ifIdOnTheTree = false;

        levelOrderTraversal({
          root: this.treeData,
          cb: ({ node }) => {
            const { id } = node;
            const ifFinded = id === selectedData.id;

            ifIdOnTheTree = ifFinded;

            return ifFinded;
          },
        });

        // 如果没有传入selectedId，使用树中的第一个节点
        selectedData = ifIdOnTheTree ? selectedData : this.treeData[0];

        if (selectedData) {
          this.$refs.tree.setCurrentKey(selectedData.id);
          this.handleNodeClick(selectedData);
        } else {
          this.handleNodeClick(null);
        }
      });
    },
    handleNodeClick(data) {
      const ids = getTreeIds({ root: data });
      typeof this.nodeClick === "function" && this.nodeClick({ data, ids });
    },
    getData() {
      return service.getTree().then((res) => {
        const data = getArray(res.data);
        this.treeData = data;
        localStorage.setItem("treeData", JSON.stringify(this.treeData));
        if (this.treeData && this.treeData.length > 0) {
          const firstLeafId = this.getFirstLeafId(this.treeData[0]);
          this.$emit("getFirstLeafId", firstLeafId);
        }

        return data;
      });
    },
    getFirstLeafId(data) {
      if (!data.children || data.children.length === 0) {
        return data.id;
      } else {
        return this.getFirstLeafId(data.children[0]);
      }
    },
    remove(data) {
      this.$refs.tree.remove(data);
    },
    // 树节点的内容区的渲染
    renderContent(h, { node, data, store }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon">
            <span class="node-icon" style="margin-right: 5px;">
              <svg-icon
                icon-class="mib-folder"
                style="width: 14px; height: 14px"
              />
            </span>
            {node.label}
          </div>
        </div>
      );
    },
  },
};
</script>
<style lang="scss" scoped>
.tree-container {
  height: 100%;
  margin-right: 5px;
  border-radius: 8px 8px 8px 8px;
  opacity: 1;
  font-size: 14px;
  font-weight: 400;
  color: var(--basic-font-color);
  line-height: 22px;
  // padding: 20px 16px;
  display: flex;
  flex-direction: column;

  .tree-wrapper {
    flex: 1;
    overflow: auto;

    .filter-tree {
      background-color: transparent;
    }
  }
}

::v-deep {
  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    overflow: hidden;

    .label-icon {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .node-btns {
      display: none;
      align-items: center;
    }

    &:hover {
      .node-btns {
        display: flex;
      }
    }
  }
}
</style>
