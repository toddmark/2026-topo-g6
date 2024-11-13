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
    />
  </div>
</template>

<script src="./index.js"></script>
