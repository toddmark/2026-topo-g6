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
        node-key="metaClass"
        ref="tree"
        use-expanded-cache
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
<script src="./index.js"></script>
<style lang="scss" scoped>
.tree-container {
  height: 100%;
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
