<template>
  <div class="port-list">
    <div class="btns" v-if="!readonly">
      <el-button type="text" @click="openAddPortDialog">选择</el-button>
      <el-button @click="batchDeletePort" type="text">删除</el-button>
    </div>
    <div class="table-container">
      <hite-static-table
        ref="portTable"
        :config="portTableConfig"
        :value="list"
        :readonly="readonly"
        no-hover
      ></hite-static-table>
    </div>
    <add-port-dialog
      v-if="addPortDialogVisible"
      v-model="addPortDialogVisible"
      :resourceId="resourceId"
      :selected="selected"
      @confirm="addPort"
    />
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.btns {
  border: 1px solid var(--basic-border-color);
  border-bottom: none;
  padding: 3px 12px;
  font-size: 0;
}
</style>
