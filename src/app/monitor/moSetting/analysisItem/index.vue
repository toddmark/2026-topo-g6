<template>
  <div class="container analysisItem-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryAnalysisItemList">
          <template #headers>
            <hite-button @click="addAnalysisItem">新增</hite-button>
            <hite-button @click="batchDelAnalysisItem">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .analysisItem-container {
  }
</style>
