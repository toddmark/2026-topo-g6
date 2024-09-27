<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          :searchBar="false"
          v-model="tableConfig"
          :page="page"
          @load="queryList"
        />
      </div>
    </div>
  </div>
</template>
<script src="./ringChangePage.js"></script>
<style lang="scss" scoped>
.progress-container {
  padding-bottom: 8px;
}
</style>
