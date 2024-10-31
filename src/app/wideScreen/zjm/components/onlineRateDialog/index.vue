<template>
  <hite-dialog
    class="common-dialog online-rate-dialog"
    :title="title"
    :visible="visible"
    width="800px"
    top="10vh"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <hite-main-table
        ref="table"
        :page="tableValues"
        :config="tableConfig"
        :searchBar="false"
        :immediate="false"
        @load="loadPage"
      >
        <template v-slot:row="data">
          <hite-progress
            v-if="data.column.name === 'onlineRate'"
            :stroke-width="22"
            :percentage="data.row[data.column.name]"
          ></hite-progress>
        </template>
      </hite-main-table>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-content {
  padding: 16px;
}
</style>
