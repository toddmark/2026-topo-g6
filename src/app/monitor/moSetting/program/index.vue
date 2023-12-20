<template>
  <div class="container program-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-permission-button type="primary" permission="monitor:program:add" @click="goAdd">新增</hite-permission-button>
            <hite-permission-button type="primary" permission="monitor:program:del" @click="batchDelProgram">删除</hite-permission-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <tools-dialog :config="act"></tools-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.program-container {
}
</style>
