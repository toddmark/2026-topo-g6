<template>
  <el-form
    class="task-resource-table"
    v-hite-loading-progress="testingCfg.loading"
    :element-progress-loading-text="testingCfg.text"
    :element-progress-loading-attrs="JSON.stringify(testingCfg.progress)"
    :element-progress-loading-text-dot="testingCfg.textDot"
    element-progress-loading-border="true"
  >
    <div v-if="!disabled" class="btns-container">
      <div class="btns">
        <el-button type="text" @click="openResourceDialog">选择</el-button>
        <el-button @click="batchDelResource" type="text">删除</el-button>
        <el-button :loading="testing" @click="batchTest" type="text"
          >测试</el-button
        >
      </div>
    </div>
    <hite-static-table
      ref="resourceTable"
      :value="tableData"
      :config="taskResourceTableCfg"
      @selectionChange="selectResourceChange"
    >
      <template v-slot:nestHeader="scope">
        <template v-if="['ssh', 'telnet', 'snmp'].includes(scope.column.name)">
          <el-checkbox
            v-if="!hideAll[scope.column.name]"
            :disabled="disabled"
            :indeterminate="indeterminate[scope.column.name]"
            :value="checkAll[scope.column.name]"
            @change="
              (value, event) => handleCheckAllChange({ scope, value, event })
            "
          ></el-checkbox>
        </template>
        <template v-else-if="scope.column.name === 'tftp'">
          <el-checkbox
            v-if="!hideAll[scope.column.name]"
            :indeterminate="indeterminate[scope.column.name]"
            :value="checkAll[scope.column.name]"
            :disabled="disabled || disableAll[scope.column.name]"
            @change="
              (value, event) => handleCheckAllChange({ scope, value, event })
            "
          ></el-checkbox>
        </template>
      </template>
      <template v-slot:row="scope">
        <template v-if="['ssh', 'telnet', 'snmp'].includes(scope.column.name)">
          <el-checkbox
            v-if="!scope.row._hide[scope.column.name]"
            :disabled="disabled"
            :value="scope.row[scope.column.name]"
            @change="
              (value, event) => handleCheckChange({ scope, value, event })
            "
          ></el-checkbox>
        </template>
        <template v-else-if="scope.column.name === 'tftp'">
          <el-checkbox
            v-if="!scope.row._hide[scope.column.name]"
            :value="scope.row[scope.column.name]"
            :disabled="disabled || scope.row._disabled[scope.column.name]"
            @change="
              (value, event) => handleCheckChange({ scope, value, event })
            "
          ></el-checkbox
        ></template>
        <template
          v-else-if="
            ['channelSuccess', 'configSuccess'].includes(scope.column.name)
          "
        >
          <template v-if="__isNotEmpty(scope.row[scope.column.name])">
            <span :class="getStatusColor(scope.row[scope.column.name])">{{
              scope.row[scope.column.name] ? "正常" : "失败"
            }}</span>
          </template>
          <template v-else>
            <span class="column-placeholder">--</span>
          </template>
        </template>
      </template>
    </hite-static-table>

    <hite-dialog
      class="common-dialog"
      :visible.sync="resourceDialog.show"
      title="资源"
      width="65%"
      top="13vh"
      @close="closeSelect"
    >
      <div class="dialog-wrapper" v-loading="resourceDialog.loading">
        <div class="dialog-table">
          <el-form class="empty-form">
            <el-form-item>
              <hite-main-table
                v-if="resourceDialog.show"
                :immediate="false"
                ref="resourceTableInDialog"
                v-model="resourceDialog.config"
                :page="resourceDialog.page"
                @load="loadPage"
              >
              </hite-main-table>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
        v-loading="resourceDialog.loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="closeSelect">取消</hite-button>
        <hite-button @click="confirmSelect">确定</hite-button>
      </span>
    </hite-dialog>

    <hite-dialog
      class="common-dialog config-file-dialog"
      :visible.sync="configFileDialog.show"
      title="配置详情"
      width="65%"
      top="13vh"
      @close="closeConfigFileDialog"
    >
      <div class="dialog-wrapper">
        <MonacoEditor :text="configFileDialog.fileContent" />
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button @click="closeConfigFileDialog">关闭</hite-button>
      </span>
    </hite-dialog>
  </el-form>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.task-resource-table {
  .btns-container {
    border: 1px solid var(--header-row-class-name-border-color);
    border-bottom: none;
    padding: 3px 17px;
    ::v-deep {
      .el-button + .el-button {
        margin-left: 8px;
      }
    }
  }
}
.static-table-container .static-table-wrapper {
  ::v-deep {
    .cell {
      padding-left: 10px !important;
      padding-right: 10px !important;
    }
  }
}

::v-deep {
  .el-checkbox .el-checkbox__input.is-disabled .el-checkbox__inner {
    background-color: var(--el-checkbox__input-is-disabled-checkbox__inner-bg);
    border-color: var(--el-checkbox__input-is-disabled-checkbox__inner-border);
  }
  .static-table-container
    > .table-wrapper
    > .static-table-wrapper:has(> .el-table__fixed-right)
    .el-table__header
    tr:last-child
    .headerCellClassName:nth-last-child(3) {
    border-right: 1px solid var(--header-row-class-name-border-color);
  }

  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .cellClassName
    .el-checkbox__input.is-disabled.is-checked
    .el-checkbox__inner,
  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .headerCellClassName
    .el-checkbox__input.is-disabled.is-checked
    .el-checkbox__inner {
    background: var(--el-radio__inner-disabled-checked-bg);
    border: 1px solid
      var(--el-checkbox__input-is-disabled-checkbox__inner-border);
  }
}
</style>
<style lang="scss" scoped>
.config-file-dialog {
  .dialog-wrapper {
    height: 500px;
    padding: 8px;
  }
}
</style>
