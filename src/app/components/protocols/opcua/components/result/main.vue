<template>
  <hite-row
    class="opcua-result"
    :span="24"
    :gutter="20"
    style="margin-right: 25px"
  >
    <hite-col :span="12">
      <hite-form-item label="节点" key="nodes">
        <div class="tree-wrapper" v-loading="loading">
          <hite-tree
            v-if="treeLoaded"
            ref="tree"
            highlight-current
            node-key="nodeId"
            :props="props"
            :data="treeData"
            :default-expanded-keys="defaultExpandedKeys"
            :filter-node-method="filterNode"
            :render-content="renderContent"
            @node-expand="handleNodeExpand"
            @node-collapse="handleNodeCollapse"
            @node-click="handleNodeClick"
          />
        </div>
      </hite-form-item>
    </hite-col>
    <hite-col v-if="variableList.length > 0" :span="12">
      <hite-form-item label="结果" key="variableList">
        <hite-horizontal-table
          :rows="variableTableRows"
          :list="variableList"
          :thStyle="{ width: '110px' }"
        />
      </hite-form-item>
    </hite-col>
  </hite-row>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.tree-wrapper {
  border: 1px solid var(--basic-border-color);
  border-radius: 4px;
  max-height: 300px;
  overflow: auto;
  min-height: 50px;
  padding: 8px;
}
::v-deep {
  .custom-tree-node {
    .node-label {
      margin-left: 3px;
    }
  }
}
</style>
