<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="700px"
    top="10vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-static-table :config="tableConfig" :value="list">
        <template v-slot:row="scope">
          <hite-input
            v-if="scope.column.name == 'portAlias'"
            v-model="scope.row.portAlias"
          />
        </template>
      </hite-static-table>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button key="close" type="default" @click="close">关闭</hite-button>
      <hite-button key="confirm" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px;
}
</style>
