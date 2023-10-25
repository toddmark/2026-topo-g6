<template>
  <div class="resource-select">
    <hite-reference :items="data" paramKey="id" paramLabel="label" @closeItem="deleteData" @clickItem="openDetail"
      :placeholder="!readonly? '请选择': ''"  :readonly="readonly" :multiple="multiple" :validate="validate">
      <div class="append-icon" @click="openSelect" v-if="!readonly">
        <svg-icon icon-class="select" style="width: 16px; height: 16px" class-name="icon-search" />
      </div>
    </hite-reference>
    <el-dialog :visible.sync="select.visible" title="选择资源" width="65%" top="9vh" :close-on-click-modal="false"
      :close-on-press-escape="false" append-to-body>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-if="select.visible" v-model="select.config" :page="select.page" @load="loadPage"
            @selectionChange="selectChange">
          </hite-main-table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeSelect">取消</el-button>
        <el-button type="primary" :disabled="select.item == null" @click="confirmSelect">确定</el-button>
      </span>
    </el-dialog>
    <hite-dialog :visible.sync="detail.visible" title="资源详情" width="65%" top="9vh">
      <div class="dialog-wrapper" v-if="detail.visible">
        <div class="dialog-body-wrapper">
          <form-body v-model="detail.data" :form="form" :mode="mode" :readonly="true" style="height: 600px"></form-body>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeDetail">确定</el-button>
      </div>
    </hite-dialog>
  </div>
</template>
<script src="./index.js">
</script>

<style lang="scss" scoped>
.resource-select {
  min-height: 32px;
  background: var(--basic-bg-color);
}

.dialog-body-wrapper {
  padding: 8px;
  height: 100%;
  overflow: auto;
}
</style>
