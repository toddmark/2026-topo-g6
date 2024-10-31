<template>
  <hite-dialog
    class="common-dialog online-rate-dialog"
    :title="title"
    :visible="visible"
    width="800px"
    :append-to-body="false"
    @close="close"
  >
    <div class="dialog-content" v-loading="loading">
      <hite-static-table ref="table" :value="tableValues" :config="tableConfig">
        <template v-slot:row="data">
          <hite-progress
            v-if="data.column.name === 'onlineRate'"
            :stroke-width="22"
            :percentage="data.row[data.column.name]"
          ></hite-progress>
        </template>
      </hite-static-table>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
    >
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-content {
  padding-top: 16px;
  padding-bottom: 10px;
}

.online-rate-dialog {

}
</style>
