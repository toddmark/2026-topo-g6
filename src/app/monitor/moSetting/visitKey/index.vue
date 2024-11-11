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
            <hite-button permission="resource:credential:add" @click="goAdd"
              >新增</hite-button
            >
            <hite-button
              permission="resource:credential:del"
              @click="batchDelVisitKey"
              >删除</hite-button
            >
            <!-- <hite-button permission="resource:credential:add" @click="openImport">导入</hite-button> -->
            <el-upload
              class="import-btn"
              action="no action"
              accept=".xlsx, .xls"
              :show-file-list="false"
              :before-upload="handleBeforeUpload"
            >
              <hite-button>导入</hite-button>
            </el-upload>
            <hite-button
              class="export-btn"
              @click="exportResource"
              :loading="exportResourceLoading"
              >导出</hite-button
            >
          </template>
          <template v-slot:row="data">
            <template v-if="data.column.name == 'conditions'">
              <hite-tooltip
                effect="dark"
                :content="displayConditions({ row: data.row })"
                placement="top"
              >
                <span
                  style="
                    display: inline-block;
                    width: 100%;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                    vertical-align: middle;
                  "
                >
                  <span
                    v-if="data.row.conditions && data.row.conditions.length > 0"
                    >{{ displayConditions({ row: data.row }) }}</span
                  >
                  <span v-else>--</span></span
                >
              </hite-tooltip>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog
      class="visitKey-import-dialog"
      title="导入"
      :visible.sync="importConfig.visible"
      @close="closeImport"
    >
      <el-form v-if="importConfig.visible">
        <el-row>
          <el-col :span="21">
            <el-form-item label="文件" label-width="100px">
              <el-upload
                ref="upload"
                :limit="1"
                :auto-upload="false"
                list-type="text"
                :accept="'.crdt'"
                :on-change="importFileChanged"
              >
                <hite-button slot="trigger" size="small" type="primary"
                  >选取文件</hite-button
                >
              </el-upload>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="21" v-show="importConfig.text != ''">
            <el-form-item label="内容" label-width="100px">
              <span>{{ importConfig.text }}</span>
            </el-form-item>
          </el-col> -->
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeImport">关闭</hite-button>
        <hite-button
          :disabled="importConfig.name == ''"
          @click="confirmImport(true)"
          >导入(删除已有)</hite-button
        >
        <hite-button
          :disabled="importConfig.name == ''"
          @click="confirmImport(false)"
          >导 入</hite-button
        >
      </div>
    </hite-dialog>
    <tools-dialog :config="act"></tools-dialog>
    <adapt-list ref="adaptListRef" :form="itemForm" />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.visitKey-import-dialog {
  .el-form-item--mini.el-form-item {
    margin-top: 18px;
  }
}

.import-btn,
.export-btn {
  float: left;
  margin-left: 4px;
}
</style>

<style lang="scss">
.import-result-dialog_visitKey {
  display: block;
  .dialog-wrapper {
    padding: 20px 60px !important;
    .message-section {
      align-items: flex-start;
    }
  }
}
</style>
