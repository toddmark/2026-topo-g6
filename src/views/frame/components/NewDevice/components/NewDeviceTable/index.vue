<template>
  <div class="imported-table">
    <hite-static-table
      ref="mainTable"
      :config="tableConfig"
      v-bind="$attrs"
      v-on="$listeners"
    >
      <template v-slot:row="scope">
        <span
          v-if="scope.column.name === 'type'"
          :class="getStatusColor(scope.row.type)"
        >
          <hite-cell-tooltip :value="getStatusText(scope.row.type)" />
        </span>
        <template v-else-if="scope.column.name == 'label'">
          <hite-cell-tooltip
            :value="scope.row.label"
            :is-link="isDevMode"
            @click="openMonacoDialog(scope)"
          />
        </template>
      </template>
    </hite-static-table>
    <monaco-editor-dialog
      v-if="monacoEditorConfig.visible"
      :visible="monacoEditorConfig.visible"
      :title="monacoEditorConfig.title"
      :text="monacoEditorConfig.text"
      @close="closeMonacoDialog"
    ></monaco-editor-dialog>
    <resource-detail-dialog
      v-if="resourceDetailDialogCfg.visible"
      :visible="resourceDetailDialogCfg.visible"
      :meta="resourceDetailDialogCfg.meta"
      :label="resourceDetailDialogCfg.label"
      :ip="resourceDetailDialogCfg.ip"
      :id="resourceDetailDialogCfg.id"
      @close="closeResourceDetailDialog"
    ></resource-detail-dialog>
    <hite-dialog
      v-if="resourceListDialogCfg.visible"
      :visible="resourceListDialogCfg.visible"
      class="common-dialog imported-resource-dialog"
      title="入库资源"
      width="1000px"
      @close="closeResourceListDialog"
    >
      <div class="dialog-wrapper">
        <imported-table
          ref="importedTable"
          :page="resourceListDialogCfg.list"
          :immediate="false"
          :search-bar="false"
        ></imported-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeResourceListDialog">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.imported-table {
  height: 100%;
}
.imported-resource-dialog {
  .dialog-wrapper {
    padding: 16px;
  }
}
.skyblue-column {
  ::v-deep {
    .link-tooltip-text {
      color: #30b0c7 !important;
    }
  }
}
.green-column {
  ::v-deep {
    .link-tooltip-text {
      color: #339f28 !important;
    }
  }
}
.red-column {
  ::v-deep {
    .link-tooltip-text {
      color: #f84040 !important;
    }
  }
}
</style>
