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
            <hite-button key="add" permission="monitor:program:add" @click="goAdd">新增</hite-button>
            <hite-button key="delete" permission="monitor:program:del" @click="batchDelProgram">删除</hite-button>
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
