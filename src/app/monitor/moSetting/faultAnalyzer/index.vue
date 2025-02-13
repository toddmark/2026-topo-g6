<template>
  <div class="container faultAnalyzer-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button
              @click="goAdd"
              >新增</hite-button
            >
            <hite-button
              @click="batchDelFaultAnalyzer"
              >删除</hite-button
            >
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'state'"
              :style="'color:' + getStateColor(data.row.state)"
            >
              {{ data.row.state === 'NEVER'? '未分析': data.row.state === 'DONE'? '已分析': '分析中(' + data.row.runningCount + ')'}}
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.faultAnalyzer-container {
}
</style>