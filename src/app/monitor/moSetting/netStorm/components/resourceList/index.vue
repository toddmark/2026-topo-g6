<template>
  <div class="resource-list">
    <div class="btns">
      <el-button type="text" @click="openAddResourceDialog">增加</el-button>
      <el-button @click="batchDeleteResource" type="text">删除</el-button>
    </div>
    <hite-static-table
      ref="resourceTable"
      :config="resourceTableConfig"
      :value="resourceList"
    >
      <template v-slot:row="scope">
        <template v-if="scope.column.name == 'portLabel'">
          {{ joinValues({ portList: scope.row.portList, key: "portLabel" }) }}
        </template>
        <template v-else-if="scope.column.name == 'portVlan'">
          {{ joinValues({ portList: scope.row.portList, key: "portVlan" }) }}
        </template>
      </template>
      <template v-slot:expand="expand">
        <port-list
          :list="expand.row.portList"
          :resourceId="expand.row.resourceId"
        />
      </template>
    </hite-static-table>
    <add-resource-dialog
      v-if="addResourceDialogVisible"
      v-model="addResourceDialogVisible"
      :selected="selected"
      @confirm="addResource"
    />
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.btns {
  border-left: 1px solid var(--basic-border-color);
  border-right: 1px solid var(--basic-border-color);
  padding: 3px 12px;
  font-size: 0;
}
</style>
