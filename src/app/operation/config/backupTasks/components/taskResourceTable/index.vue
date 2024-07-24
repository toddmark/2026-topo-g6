<template>
  <el-form class="task-resource-table">
    <div v-if="!disabled" class="btns-container">
      <div class="btns">
        <el-button type="text" @click="openResourceDialog">增加</el-button>
        <el-button @click="batchDelResource" type="text">删除</el-button>
        <el-button :loading="testing" @click="batchTest" type="text"
          >测试</el-button
        >
      </div>
    </div>
    <div class="static-table-container">
      <div class="table-wrapper">
        <el-table
          class="static-table-wrapper"
          ref="resourceTable"
          :data="tableData"
          header-row-class-name="headerRowClassName"
          :header-cell-style="{
            height: '32px',
          }"
          :row-style="{ height: '36px' }"
          row-class-name="rowClassName"
          cell-class-name="cellClassName"
          style="width: 100%"
          :maxHeight="maxHeight"
          @selection-change="selectResourceChange"
        >
          <el-table-column
            v-if="showSelection"
            type="selection"
            align="center"
            fixed="left"
          >
          </el-table-column>
          <el-table-column
            prop="label"
            label="资源名称"
            align="center"
            min-width="150"
          ></el-table-column>
          <el-table-column
            prop="ip"
            label="管理IP"
            align="center"
            min-width="130"
          >
          </el-table-column>
          <el-table-column
            prop="manufacturer"
            label="厂商"
            align="center"
            min-width="160"
          >
          </el-table-column>
          <el-table-column
            prop="model"
            label="型号"
            align="center"
            min-width="160"
          >
          </el-table-column>
          <el-table-column label="SSH" align="center" prop="ssh">
            <el-table-column prop="ssh" align="center" width="88">
              <template slot="header" slot-scope="scope">
                <el-checkbox
                  v-if="!hideAll[scope.column.property]"
                  :disabled="disabled"
                  :indeterminate="indeterminate[scope.column.property]"
                  :value="checkAll[scope.column.property]"
                  @change="
                    (value, event) =>
                      handleCheckAllChange({ scope, value, event })
                  "
                ></el-checkbox>
              </template>
              <template slot-scope="scope">
                <el-checkbox
                  v-if="!scope.row._hide[scope.column.property]"
                  :disabled="disabled"
                  :value="scope.row[scope.column.property]"
                  @change="
                    (value, event) => handleCheckChange({ scope, value, event })
                  "
                ></el-checkbox>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="Telnet" align="center">
            <el-table-column prop="telnet" align="center" width="88">
              <template slot="header" slot-scope="scope">
                <el-checkbox
                  v-if="!hideAll[scope.column.property]"
                  :disabled="disabled"
                  :indeterminate="indeterminate[scope.column.property]"
                  :value="checkAll[scope.column.property]"
                  @change="
                    (value, event) =>
                      handleCheckAllChange({ scope, value, event })
                  "
                ></el-checkbox>
              </template>
              <template slot-scope="scope">
                <el-checkbox
                  v-if="!scope.row._hide[scope.column.property]"
                  :disabled="disabled"
                  :value="scope.row[scope.column.property]"
                  @change="
                    (value, event) => handleCheckChange({ scope, value, event })
                  "
                ></el-checkbox>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="SNMP" align="center">
            <el-table-column prop="snmp" align="center" width="88">
              <template slot="header" slot-scope="scope">
                <el-checkbox
                  v-if="!hideAll[scope.column.property]"
                  :disabled="disabled"
                  :indeterminate="indeterminate[scope.column.property]"
                  :value="checkAll[scope.column.property]"
                  @change="
                    (value, event) =>
                      handleCheckAllChange({ scope, value, event })
                  "
                ></el-checkbox>
              </template>
              <template slot-scope="scope">
                <el-checkbox
                  v-if="!scope.row._hide[scope.column.property]"
                  :disabled="disabled"
                  :value="scope.row[scope.column.property]"
                  @change="
                    (value, event) => handleCheckChange({ scope, value, event })
                  "
                ></el-checkbox>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="存入TFTP" align="center">
            <el-table-column prop="tftp" align="center" width="88">
              <template slot="header" slot-scope="scope">
                <el-checkbox
                  v-if="!hideAll[scope.column.property]"
                  :indeterminate="indeterminate[scope.column.property]"
                  :value="checkAll[scope.column.property]"
                  :disabled="disabled || disableAll[scope.column.property]"
                  @change="
                    (value, event) =>
                      handleCheckAllChange({ scope, value, event })
                  "
                ></el-checkbox>
              </template>
              <template slot-scope="scope">
                <el-checkbox
                  v-if="!scope.row._hide[scope.column.property]"
                  :value="scope.row[scope.column.property]"
                  :disabled="
                    disabled || scope.row._disabled[scope.column.property]
                  "
                  @change="
                    (value, event) => handleCheckChange({ scope, value, event })
                  "
                ></el-checkbox>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column
            prop="channelSuccess"
            label="通道状态"
            align="center"
            min-width="80"
          >
            <template slot-scope="scope">
              <template v-if="__isNotEmpty(scope.row.channelSuccess)">
                <span :class="getStatusColor(scope.row.channelSuccess)">{{
                  scope.row.channelSuccess ? "正常" : "失败"
                }}</span>
              </template>
              <template v-else>
                <span class="column-placeholder">--</span>
              </template>
            </template>
          </el-table-column>
          <el-table-column
            prop="configSuccess"
            label="配置获取"
            align="center"
            min-width="80"
          >
            <template slot-scope="scope">
              <template v-if="__isNotEmpty(scope.row.configSuccess)">
                <span :class="getStatusColor(scope.row.configSuccess)">{{
                  scope.row.configSuccess ? "成功" : "失败"
                }}</span>
              </template>
              <template v-else>
                <span class="column-placeholder">--</span>
              </template>
            </template>
          </el-table-column>
          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            :width="50"
          >
            <template slot-scope="scope">
              <a v-if="Boolean(scope.row.content)">
                <hite-button
                  size="mini"
                  type="text"
                  icon="&#xe669;"
                  label="查看配置"
                  :timeout="1000"
                  class="table-action-button"
                  @click="openConfigFileDialog(scope.row)"
                >
                </hite-button>
              </a>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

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
          <hite-main-table
            v-if="resourceDialog.show"
            :immediate="false"
            ref="resourceTableInDialog"
            v-model="resourceDialog.config"
            :page="resourceDialog.page"
            @load="loadPage"
          >
          </hite-main-table>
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
}
</style>
<style lang="scss" scoped>
.config-file-dialog {
  .dialog-wrapper {
    height: 500px;
    padding: 8px;
  }
}
::v-deep {
  .el-checkbox {
    font-size: 0;
    line-height: 1;
  }
}
</style>
