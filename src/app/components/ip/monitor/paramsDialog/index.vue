<template>
  <hite-dialog
    title="IP监控参数"
    :visible="visible"
    width="1000px"
    height="80%"
    :append-to-body="false"
    @close="handleClose"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        ref="form"
        :model="settings"
        label-width="150px"
        :rules="rules"
        class="dialog-form"
      >
        <hite-row :span="24" :gutter="0">
          <hite-col :span="12">
            <hite-form-item label="资源监控间隔(s)" prop="interval">
              <el-input-number
                v-model="settings.interval"
                :min="1"
                :max="60"
                :controls="false"
                placeholder="请输入"
                style="width: 100%"
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="子网监控间隔(s)" prop="otherInterval">
              <el-input-number
                v-model="settings.otherInterval"
                :min="10"
                :max="999999999"
                :controls="false"
                placeholder="请输入"
                style="width: 100%"
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="超时时间(ms)" prop="timeout">
              <el-input-number
                v-model="settings.timeout"
                :min="300"
                :max="10000"
                :controls="false"
                placeholder="请输入"
                style="width: 100%"
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="包数" prop="packageCount">
              <el-input-number
                v-model="settings.packageCount"
                :min="1"
                :max="20"
                :controls="false"
                placeholder="请输入"
                style="width: 100%"
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="包大小(字节)" prop="packageSize">
              <el-input-number
                v-model="settings.packageSize"
                :min="10"
                :max="5000"
                :controls="false"
                placeholder="请输入"
                style="width: 100%"
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="tcp端口" prop="tcpPorts">
              <hite-select
                v-model="settings.tcpPorts"
                :options="tcpPortOptions"
                allow-create
                filterable
                default-first-option
                multiple
                placeholder="请选择"
                @change="changePortsOptions"
              ></hite-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="是否开启ARP" prop="arpEnable">
              <hite-switch
                v-model="settings.arpEnable"
                :active-value="1"
                :inactive-value="0"
                active-text="开启"
                inactive-text="关闭">
              </hite-switch>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="ARP状态超时时间(s)" prop="arpTimeout">
              <el-input-number
                v-model="settings.arpTimeout"
                :min="1"
                :max="10000"
                :controls="false"
                placeholder="请输入"
                style="width: 100%"
              />
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="handleClose">关闭</hite-button>
      <hite-button
        :loading="cfmBtnLoading"
        :disabled="!unsaveObj[`settings`]"
        @click="save"
        >保存</hite-button
      >
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-form {
  padding: 20px 24px 10px 44px;
  ::v-deep {
    .el-form-item {
      padding-right: 20px !important;
    }
  }
}
</style>
