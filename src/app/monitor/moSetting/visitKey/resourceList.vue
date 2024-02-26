<template>
  <el-tabs type="card" v-model="current">
    <el-tab-pane label="命中清单" name="hit">
      <hite-main-table v-if="current === 'hit'" ref="table" v-model="hitConfig" :page="page" @load="loadPage"
        :readonly="true">
        <template v-slot:row="scope">
          <template v-if="scope.column.name === 'crdt'">
            <template v-if="map[scope.row.id]">
              <el-tag effect="dark" :type="map[scope.row.id].status === 0 ? 'danger' : ''">
                <div :style="map[scope.row.id].status === -1 ? { 'text-decoration': 'line-through' } : { 'text-decoration': 'none' }">
                  <span v-if="map[scope.row.id].credentialId === credential.id">{{ credential.name }}</span>
                  <span v-else>其他</span>
                </div>
              </el-tag>
            </template>
            <span v-else>未设置</span>
          </template>
        </template>
      </hite-main-table>
    </el-tab-pane>
    <el-tab-pane :label="usedTitle" name="used">
      <hite-static-table ref="usedTable" :config="usedConfig" :value="used">
        <template v-slot:row="scope">
          <template v-if="scope.column.name === 'crdt'">
            <el-tag effect="dark" type="danger" v-if="map[scope.row.id].status === -1">{{ credential.name }}</el-tag>
            <el-tag effect="dark" type="warning" v-else-if="map[scope.row.id].status === 0">{{ credential.name
            }}</el-tag>
            <el-tag effect="dark" v-else>{{ credential.name }}</el-tag>
          </template>
        </template>
      </hite-static-table>
    </el-tab-pane>
    <hite-dialog title="重新连接" :visible.sync="test.visible" width="300px" height="40%" @close="closeReconnect">
      <div class="dialog-content" style="padding-left: 120px; padding-top: 30px; padding-bottom: 30px;">
        <el-tag effect="dark" type="info" v-if="test.result === 0">重试中</el-tag>
        <el-tag effect="dark" type="danger" v-if="test.result === -1">失败</el-tag>
        <el-tag effect="dark" v-if="test.result === 1">成功</el-tag>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeReconnect">取消</hite-button>
        <hite-button :disabled="test.result != 1" @click="confirmReconnect">确认</hite-button>
      </div>
    </hite-dialog>
  </el-tabs>
</template>

<script src="./resourceList.js">
</script>