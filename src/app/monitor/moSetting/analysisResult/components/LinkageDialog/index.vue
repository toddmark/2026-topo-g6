<template>
  <div class="Linkage-dialog">
    <hite-dialog
      class="common-dialog"
      :title="title"
      :visible="visible"
      top="10vh"
      width="1200px"
      @close="close"
      :append-to-body="false"
    >
      <div class="content-wrapper" v-if="list.length > 0" height="100%">
        <div class="left-container" style="width: 500px">
          <left-table :list="list" @row-click="rowClick"  :column="leftColumn" v-if="visible"/>
        </div>
        <div class="middle"></div>
        <div class="right-container" v-loading="rightLoading">
          <right-table :list="subList"  :column="rightColumn" v-if="visible" />
        </div>
      </div>
      <hite-null-data v-else text="暂无数据" />
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.Linkage-dialog {
  color: var(--basic-font-color);
  height: 100%;
}
.content-wrapper {
  padding: 10px 16px;
  display: flex;
  .left-container {
    flex: 1;
    overflow: hidden;
  }
  .right-container {
    margin-left: 10px;
    flex: 1;
    overflow: hidden;
  }
}
</style>
