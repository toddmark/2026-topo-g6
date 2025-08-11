<template>
  <hite-dialog title="拓扑图" :visible="visible" width="40%" @close="close">
    <el-tree
      v-loading="loading"
      class="virtual-node-tree"
      ref="virtualNodeTree"
      :check-strictly="false"
      show-checkbox
      node-key="id"
      :data="treeData"
      :default-checked-keys="defaultCheckedKeys"
    >
      <div class="custom-tree-node" slot-scope="{ data }" :data-id="data.id">
        <div class="node-icon">
          <svg v-if="data.isLeaf" class="hite-iconfont">
            <use xlink:href="#icon-tu"></use>
          </svg>
          <svg v-else class="hite-iconfont">
            <use xlink:href="#icon-wenjianjia"></use>
          </svg>
          <span>{{ data.label }}</span>
        </div>
      </div>
    </el-tree>
    <span
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="plain" @click="close">取消</hite-button>
      <hite-button @click="confirm">确定</hite-button>
    </span>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.virtual-node-tree {
  height: 600px;
  overflow: auto;
  .custom-tree-node {
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    width: 100%;
    margin-right: 6px;
    &:hover {
      .node-operate {
        display: block;
      }
    }
  }
  .node-icon {
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hite-iconfont {
    width: 18px;
    height: 18px;
  }
}
</style>
