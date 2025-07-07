<template>
  <el-tabs type="card" v-model="current">
    <el-tab-pane label="适用资源" name="hit">
      <hite-main-table
        v-if="current === 'hit'"
        ref="table"
        v-model="hitConfig"
        :page="page"
        @load="loadPage"
      >
        <template #headers>
          <hite-button @click="batchSet" :loading="loading">
            <hite-svg-theme icon="#icon-qiehuan" /> 替换
          </hite-button>
        </template>
        <template v-slot:row="scope">
          <template v-if="scope.column.name === 'crdt'">
            <template v-if="map[scope.row.id]">
              <span :class="getStatus(scope.row)">{{
                getTitle(scope.row)
              }}</span>
            </template>
            <span v-else>未设置</span>
          </template>
        </template>
      </hite-main-table>
    </el-tab-pane>
    <el-tab-pane :label="usedTitle" name="used">
      <hite-main-table
        ref="usedTable"
        :config="usedConfig"
        :page="used"
        :searchBar="false"
        :immediate="false"
        sortable
        @load="pagingUsed"
      >
        <template v-slot:row="scope">
          <template v-if="scope.column.name === 'crdt'">
            <template v-if="map[scope.row.id]">
              <span :class="getStatus(scope.row)">{{
                getTitle(scope.row)
              }}</span>
            </template>
            <span v-else>未设置</span>
          </template>
        </template>
      </hite-main-table>
    </el-tab-pane>
    <hite-dialog
      class="common-dialog"
      title="测试连接"
      :visible.sync="test.visible"
      width="500px"
      height="40%"
      @close="closeReconnect"
    >
      <div class="dialog-content" style="padding: 10px">
        <el-alert
          effect="dark"
          center
          type="info"
          v-if="test.result === 0"
          :closable="false"
          >重试中...</el-alert
        >
        <el-alert
          effect="dark"
          center
          type="error"
          v-if="test.result === -1"
          :closable="false"
          >{{ failMessage }}</el-alert
        >
        <el-alert
          effect="dark"
          center
          type="success"
          v-if="test.result === 1"
          :closable="false"
          >成功</el-alert
        >
        <el-alert
          effect="dark"
          center
          type="warning"
          v-if="test.result === 2"
          :closable="false"
          >{{ failMessage }}</el-alert
        >
      </div>
      <div slot="footer" class="dialog-footer">
        <template v-if="test.result === 1">
          <hite-button key="cancel" type="default" @click="closeReconnect">取消</hite-button>
          <hite-button key="confirm" @click="confirmReconnect()">确认</hite-button>
        </template>
        <template v-else>
          <hite-button key="close" @click="closeReconnect">关闭</hite-button>
        </template>
      </div>
    </hite-dialog>
  </el-tabs>
</template>

<script src="./resourceList.js"></script>

<style lang="scss" scoped>
.success {
  color: #67c23a;
}
.error {
  color: #f56c6c;
}
.info {
  color: #909399;
}
</style>
