<template>
  <div class="resource-count-tree">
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
      <div
        class="btn-wrapper"
        :title="actionBtnTitle"
        @click="showSwitchChange"
      >
        <i
          class="iconfont"
          :style="actionBtnIconColor"
          v-html="actionBtnIcon"
        ></i>
      </div>
    </div>
    <div class="tree-wrapper">
      <el-tree
        class="filter-tree"
        :data="treeData"
        :props="treeProps"
        :highlight-current="true"
        :expand-on-click-node="false"
        node-key="name"
        default-expand-all
        :filter-node-method="
          (value, data, node) =>
            this.$filterNode(value, data, node, treeProps.label)
        "
        @node-click="handleNodeClick"
        ref="tree"
      >
      </el-tree>
    </div>
    <hite-beeper
      type="websocket"
      :topics="[
        'meta_object_resource_create',
        'meta_object_resource_delete',
        'meta_object_resource_change',
        'meta_class',
      ]"
      @beep="reload"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.resource-count-tree {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.search-wrapper {
  display: flex;
  align-items: center;

  .search-input {
    flex-grow: 1;
    width: 0;
  }

  .search-suffix {
    .iconfont {
      width: 14px;
      height: 14px;
      opacity: 0.6;
    }
  }

  .btn-wrapper {
    width: 32px;
    height: 32px;
    text-align: center;
    line-height: 32px;
    border: 1px solid var(--basic-border-color);
    background: rgba(199, 208, 229, 0.1);
    border-radius: 4px 4px 4px 4px;
    margin-left: 8px;
    user-select: none;
    cursor: pointer;
    &.disabled {
      opacity: 0.6;
      cursor: not-allowed;
      .iconfont {
        opacity: 0.6;
      }
    }
  }
}

.tree-wrapper {
  flex: 1;
  overflow: auto;
}
</style>
