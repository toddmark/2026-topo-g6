<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button type="primary" @click="openScanParametersDialog"
              >扫描设置</hite-button
            >
            <hite-button type="primary" @click="scan">扫描</hite-button>
          </template>
          <template v-slot:row="scope">
            <span
              v-if="
                scope.column.name == 'interval' && scope.row.endTime != null
              "
              >{{
                __formatDuration(scope.row.startTime, scope.row.endTime)
              }}</span
            >
            <span v-if="scope.column.name == 'status'">
              <span style="color: #52bc47" v-if="scope.row.status == 'succeed'"
                >成功</span
              >
              <span
                style="color: #f2ae00"
                v-if="scope.row.status == 'processing'"
                >进行中</span
              >
              <span
                style="color: #4679fc"
                v-if="scope.row.status == 'interrupted'"
                >中断</span
              >
              <span style="color: #f84040" v-if="scope.row.status == 'failed'"
                >失败</span
              >
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog
      class="common-dialog scan-parameters-dialog"
      title="扫描参数"
      :visible="scanParametersDialog.visible"
      width="1000px"
      height="80%"
      @close="closeScanParametersDialog"
    >
      <div class="dialog-wrapper" v-loading="scanParametersDialog.loading">
        <hite-form
          :model="scanParametersDialog.form"
          :rules="scanParametersDialog.rules"
          label-position="right"
          label-width="98px"
          ref="scanParametersDialogForm"
          class="content-form"
        >
          <hite-row>
            <hite-col :span="12">
              <hite-form-item
                label="开启扫描"
                prop="scanStatus"
                key="scanStatus"
              >
                <hite-switch
                  v-model="scanParametersDialog.form.scanStatus"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                  active-value="1"
                  inactive-value="0"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item
                label="扫描频率(分)"
                prop="scanInterval"
                key="scanInterval"
              >
                <el-input-number
                  v-model="scanParametersDialog.form.scanInterval"
                  controls-position="right"
                  :min="minScanInterval"
                  :max="maxScanInterval"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item
                label="开启警告"
                prop="alertStatus"
                key="alertStatus"
              >
                <hite-switch
                  v-model="scanParametersDialog.form.alertStatus"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                  active-value="1"
                  inactive-value="0"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item
                label="准入异常"
                prop="importAlertLevel"
                key="importAlertLevel"
              >
                <el-radio-group
                  v-model="scanParametersDialog.form.importAlertLevel"
                  class="common-level-radios"
                >
                  <el-radio
                    v-for="opt in scanParametersDialog.commonRadioOptions"
                    :label="opt.value"
                    :key="opt.value"
                  >
                    <span :class="opt.class">{{ opt.label }}</span>
                  </el-radio>
                </el-radio-group>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item
                label="MAC绑定"
                prop="macBindingAlertLevel"
                key="macBindingAlertLevel"
              >
                <el-radio-group
                  v-model="scanParametersDialog.form.macBindingAlertLevel"
                  class="common-level-radios"
                >
                  <el-radio
                    v-for="opt in scanParametersDialog.commonRadioOptions"
                    :label="opt.value"
                    :key="opt.value"
                  >
                    <span :class="opt.class">{{ opt.label }}</span>
                  </el-radio>
                </el-radio-group>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item
                label="端口绑定"
                prop="portBindingAlertLevel"
                key="portBindingAlertLevel"
              >
                <el-radio-group
                  v-model="scanParametersDialog.form.portBindingAlertLevel"
                  class="common-level-radios"
                >
                  <el-radio
                    v-for="opt in scanParametersDialog.commonRadioOptions"
                    :label="opt.value"
                    :key="opt.value"
                  >
                    <span :class="opt.class">{{ opt.label }}</span>
                  </el-radio>
                </el-radio-group>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="24">
              <hite-form-item
                ref="switchIdListFormItem"
                label="交换机"
                class="el-form-item-switchIdList"
                prop="switchIdList"
                key="switchIdList"
              >
                <div class="a-wrapper">
                  <a
                    style="margin-left: 12px; color: #39adff"
                    @click="openResourceDialog"
                  >
                    <span style="margin-left: 4px">新增</span></a
                  >
                </div>
                <hite-static-table
                  ref="scanParametersSwitchTable"
                  :value="scanParametersDialog.form.switchIdList"
                  :config="switchIdListTableConfig"
                >
                </hite-static-table>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="scanParametersDialog.loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <el-button @click="closeScanParametersDialog">关闭</el-button>
        <hite-button
          :loading="scanParametersDialog.cfmBtnLoading"
          @click="updateScanParameters"
          >保存</hite-button
        >
      </div>
    </hite-dialog>
    <hite-dialog
      title="资源"
      :visible.sync="resourceFormVisible"
      width="1000px"
      @close="closeResourceDialog"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            ref="resourceTable"
            v-if="resourceFormVisible"
            v-model="resource.config"
            :page="resource.page"
            @load="loadResourcePage"
          >
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="closeResourceDialog">取消</el-button>
        <hite-button type="primary" @click="confirmResource">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper
      :id="'ip_scan_' + $route.params.id"
      type="websocket"
      topics="ip_scan"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss">
.scan-parameters-dialog {
  .dialog-wrapper {
    padding: 16px 17px 20px 0;

    .hite-form {
      .el-form-item {
        padding-right: 16px !important;
      }
      .el-form-item-switchIdList {
        .el-form-item__label {
          line-height: 36px;
        }
      }
    }
  }
}
</style>
