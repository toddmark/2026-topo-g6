<template>
  <el-tabs type="card" v-model="current">
    <el-tab-pane label="命中清单" name="hit">
      <hite-main-table v-if="current === 'hit'" ref="table" v-model="hitConfig" :page="page" @load="loadPage"
        :readonly="true">
        <template v-slot:row="scope">
          <template v-if="scope.column.name === 'crdt'">
            <template v-if="map[scope.row.id]">
              <template v-if="map[scope.row.id].credentialId === credential.id">
                <el-tag effect="dark" type="danger" v-if="map[scope.row.id].status === -1">{{ credential.name }}</el-tag>
                <el-tag effect="dark" type="warning" v-else-if="map[scope.row.id].status === 0">{{ credential.name
                }}</el-tag>
                <el-tag effect="dark" v-else>{{ credential.name }}</el-tag>
              </template>
              <span v-else>其他</span>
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
  </el-tabs>
</template>

<script src="./resourceList.js">
</script>