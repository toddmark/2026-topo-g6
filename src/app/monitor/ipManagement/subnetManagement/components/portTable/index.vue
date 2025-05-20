<template>
  <div class="port-table">
    <div class="btns-container">
      <div class="btns">
        <el-button type="text" @click="add">增加</el-button>
        <el-button type="text" :disabled="sltBtnDisabled" @click="openSltTbDlg"
          >选择</el-button
        >
      </div>
    </div>
    <hite-main-table
      ref="portTable"
      :config="tableCfg"
      :page="tableData"
      :searchBar="false"
      :immediate="false"
    >
      <template v-slot:row="scope">
        <template v-if="scope.column.name === 'value'">
          <hite-input-number
            v-model="scope.row.value"
            :min="1"
            :max="999999"
            :controls="false"
            placeholder="请输入"
            style="width: 100%"
            @change="(value) => handlePortChange({ value, scope })"
          />
        </template>
      </template>
    </hite-main-table>

    <hite-select-table-dialog
      v-if="sltTbDlgCfg.visible"
      :visible="sltTbDlgCfg.visible"
      :title="sltTbDlgCfg.title"
      :tableConfig="sltTbDlgCfg.tableConfig"
      :page="sltTbDlgCfg.page"
      :tableOptions="sltTbDlgCfg.tableOptions"
      @confirm="confirmSltTbDlg"
      @close="closeSltTbDlg"
    />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .port-table {
    .dialog-content {
      padding: 16px;
      &-title {
        font-weight: 400;
        font-size: 14px;
        height: 22px;
        line-height: 22px;
        color: var(--basic-font-color);
        text-align: center;
      }
      &-value {
        margin-top: 6px;
      }
    }
  }

  .btns-container {
    border: 1px solid var(--header-row-class-name-border-color);
    border-bottom: none;
    padding: 3px 17px 0 17px;
    ::v-deep {
      .el-button + .el-button {
        margin-left: 8px;
      }
    }
  }

  .main-table-container {
    border: none;
  }
}
</style>
