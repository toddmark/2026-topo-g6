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