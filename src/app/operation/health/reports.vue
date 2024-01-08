<template>
  <div class="container health-reports-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryReports">
          <template #headers>
            <hite-button type="primary" @click="batchDelReports">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./reports.js">
</script>

<style lang="scss">
.health-reports-container {

}
</style>
