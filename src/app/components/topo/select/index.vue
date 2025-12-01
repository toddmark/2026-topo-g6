<template>
  <div>
    <hite-reference
      v-if="!readonly"
      :items="items"
      paramKey="id"
      paramLabel="label"
      :multiple="true"
      placeholder="请选择"
      @closeItem="handleCloseItem"
      @clickItem="handleItemClick"
      :clickable="false"
    >
      <div class="append-icon" @click="openTopoTreeDialog">
        <i class="iconfont" style="font-size: 16px; color: #39adff">&#xe693;</i>
      </div>
    </hite-reference>

    <el-tooltip
      v-else
      :content="labels"
      :manual="!labels"
      effect="dark"
      placement="top"
    >
      <el-input placeholder="请选择" readonly :value="labels"> </el-input>
    </el-tooltip>
    <topo-tree-dialog
      v-if="topoDialogCfg.visible"
      :visible="topoDialogCfg.visible"
      :default-checked-keys="topoDialogCfg.defaultCheckedKeys"
      @confirm="handleConfirm"
      @close="closeTopoTreeDialog"
      :source="source"
    />
    <hite-dialog :title="clickItem? clickItem.label: ''" :visible.sync="dialogPreviewVisible" width="932px" @close="dialogPreviewVisible = false">
      <div class="dialog-wrapper">
        <template v-if="dialogPreviewVisible">
          <TopologyChart :settingData="{treeCheck: [`${clickItem.id}`]}" style="width: 900px; height: 356px; margin: 0 auto;"/>
        </template>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogPreviewVisible = false">取消</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>
