<template>
  <el-tabs type="card" v-model="current">
    <el-tab-pane label="命中清单" name="hit">
      <hite-main-table v-if="current === 'hit'" ref="table" v-model="hitConfig" :page="page" @load="loadPage"
        :readonly="true">
        <template v-slot:row="scope">
          <template v-if="scope.column.name === 'crdt'">
            <template v-if="map[scope.row.id]">
              <el-tag effect="dark" :type="map[scope.row.id].status === 0 ? 'info' : ''">
                <div :style="map[scope.row.id].status === -1 ? { 'text-decoration': 'line-through' } : { 'text-decoration': 'none' }">
                  <span v-if="map[scope.row.id].credentialId === credential.id">{{ credential.name }}</span>
                  <span v-else>{{map[scope.row.id].name}}</span>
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
            <el-tag effect="info" type="warning" v-else-if="map[scope.row.id].status === 0">{{ credential.name
            }}</el-tag>
            <el-tag effect="dark" v-else>{{ credential.name }}</el-tag>
          </template>
        </template>
      </hite-static-table>
    </el-tab-pane>
    <hite-dialog title="测试连接" :visible.sync="test.visible" width="300px" height="40%" @close="closeReconnect">
      <div class="dialog-content">
        <el-alert type="info" v-if="test.result === 0" :closable="false">重试中</el-alert>
        <el-alert type="danger" v-if="test.result === -1" :closable="false">失败 {{ test.message }}</el-alert>
        <el-alert  type="success" v-if="test.result === 1" :closable="false">成功</el-alert>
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