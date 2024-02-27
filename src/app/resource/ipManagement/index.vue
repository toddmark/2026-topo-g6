<template>
  <div class="container ipManagement-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryIpList"
        >
          <template v-slot:row="data">
            <template v-if="data.column.name == 'status'">
              <div
                :class="
                  data.row.status === 'normal' ? 'green-column' : 'red-column'
                "
              >
                <hite-enum
                  :value="data.row.status"
                  :enum="'ip_manager_status'"
                ></hite-enum>
              </div>
            </template>
          </template>
          <template v-slot:expand="expand">
            <hite-static-table
              ref="childTable"
              :config="childTableConfig"
              :value="expand.row.portList"
              no-hover
            >
              <template v-slot:row="data">
                <template v-if="data.column.name == 'status'">
                  <div
                    :class="
                      data.row.status === 'normal'
                        ? 'green-column'
                        : 'red-column'
                    "
                  >
                    <hite-enum
                      :value="data.row.status"
                      :enum="'ip_manager_status'"
                    ></hite-enum>
                  </div>
                </template>
              </template>
            </hite-static-table>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog
      class="common-dialog ip-management-history-dialog"
      :visible.sync="ipHistoryDialog.visible"
      title="IP历史"
      width="65%"
      top="9vh"
      :show-close="true"
      @close="handleHistoryDialogCancel"
    >
      <div class="dialog-wrapper" v-loading="ipHistoryDialog.loading">
        <hite-form
          :model="ipHistoryDialog.form"
          label-position="right"
          label-width="21px"
        >
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="IP" prop="ip" key="ip">
                <hite-input :value="ipHistoryDialog.form.ip" disabled />
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
        <hite-main-table
          v-if="ipHistoryDialog.visible"
          ref="ipHistoryTable"
          v-model="ipHistoryDialog.tableConfig"
          :page="ipHistoryDialog.page"
          @load="queryHistoryList"
        >
          <template v-slot:row="data">
            <template v-if="data.column.name == 'status'">
              <div
                :class="
                  data.row.status === 'normal' ? 'green-column' : 'red-column'
                "
              >
                <hite-enum
                  :value="data.row.status"
                  :enum="'ip_manager_status'"
                ></hite-enum>
              </div>
            </template>
          </template>
        </hite-main-table>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="ipHistoryDialog.loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button @click="handleHistoryDialogCancel">取消</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .static-table-container
    .static-table-wrapper
    .el-table__expanded-cell[class*="cell"] {
    padding: 8px 8px 8px 46px;
    & > div {
      border: none;
    }
  }
}
</style>

<style lang="scss">
.ip-management-history-dialog {
  .dialog-wrapper {
    padding: 16px 24px 12px;
    .hite-form .el-form-item {
      margin-bottom: 8px;
    }
  }
}
</style>
