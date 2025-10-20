<template>
  <div class="topo-tool-resource-statistic">
    <!-- -->
    <div class="btn-line">
      <span class="export-btn" @click="openExport"><i class="iconfont">&#xe654;</i>导出清单</span>
    </div>
    <el-table
      class="statistic-table"
      header-row-class-name="table-header"
      :data="tableData"
      border
      height="300"
      :summary-method="getSummaries"
      show-summary
    >
      <el-table-column prop="metaClass" label="资源类型" width="150">
      </el-table-column>
      <el-table-column prop="count" sortable label="数量"> </el-table-column>
      <el-table-column prop="onLine" sortable label="在线"> </el-table-column>
      <el-table-column prop="offLine" sortable label="离线"> </el-table-column>
      <el-table-column prop="unknown" sortable label="未知"> </el-table-column>
    </el-table>

    <hite-dialog title="导出清单" :visible.sync="visible" width="600px" top="10vh" @close="closeDialog">
      <div class="topo-tool-resource-statistic-type-list">
        <hite-main-table
          :searchBar="false"
          ref="resourceTypeTable"
          :config="resourceTypeTableConfig"
          :page="resourceTypePage"
          @load="loadResourceTypeList">
        </hite-main-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeDialog">取消</hite-button>
        <hite-button :disabled="disabledConfirm" @click="confirm">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss">
  .topo-tool-resource-statistic {
    .btn-line {
      margin-left: 10px;
      margin-bottom: 10px;
    }
    .export-btn {
      color: #39ADFF;
      cursor: pointer;
    }

  }
  .topo-tool-resource-statistic-type-list {
    padding: 10px;
  }
</style>
