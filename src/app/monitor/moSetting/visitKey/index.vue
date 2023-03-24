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
            <hite-permission-button type="primary" permission="monitor:credential:add" @click="goAdd">新增</hite-permission-button>
            <hite-permission-button type="primary" permission="monitor:credential:del" @click="batchDelVisitKey">删除</hite-permission-button>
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