<template>
  <div class="resource-list">
    <div v-if="!readonly" class="btns">
      <el-button type="text" @click="openAddResourceDialog">选择</el-button>
      <el-button @click="batchDeleteResource" type="text">删除</el-button>
    </div>
    <div class="resource-table-container">
      <hite-static-table
        ref="resourceTable"
        :config="resourceTableConfig"
        :value="list"
        :readonly="readonly"
        @sortChange="handleSortChange"
      >
        <template v-slot:row="scope">
          <template v-if="scope.column.name == 'portLabel'">
            {{ joinValues({ portList: scope.row.portList, key: "portLabel" }) }}
          </template>
          <template v-else-if="scope.column.name == 'portVlan'">
            {{
              joinVlanValues({ portList: scope.row.portList, key: "portVlan" })
            }}
          </template>
        </template>
        <template v-slot:expand="expand">
          <port-list
            :list="expand.row.portList"
            :resource="expand.row"
            :readonly="readonly"
            v-on="$listeners"
          />
        </template>
      </hite-static-table>
    </div>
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
  border: 1px solid var(--basic-border-color);
  border-bottom: none;
  padding: 3px 12px;
  font-size: 0;
}
.resource-table-container {
  height: 424px;
}
</style>
