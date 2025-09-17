<template>
  <hite-dialog
    class="common-dialog role-dialog"
    :visible="visible"
    title="角色"
    height="80%"
    @close="closeDialog"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <div class="dialog-table">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
        </hite-main-table>
      </div>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="closeDialog">取消</hite-button>
      <hite-button @click="confirmSelect">确定</hite-button>
    </span>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
</style>
