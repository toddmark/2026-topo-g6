<template>
  <div class="container credential-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <!-- permission要修改！！！！ -->
            <hite-button
              type="primary"
              @click="goAdd"
              >新增</hite-button
            >
            <hite-button
              type="primary"
              @click="batchDelVisitKey"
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
.credential-container {
}
</style>