<template>
  <div class="container faultAnalyzer-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button key="add"
              @click="goAdd"
              permission="monitor:faPkg:add"
              >新增</hite-button
            >
            <hite-button key="delete"
              @click="batchDelFaultAnalyzer"
              permission="monitor:faPkg:del"
              >删除</hite-button
            >
            <hite-button key="setting"
              @click="openSettingDialog"
              permission="monitor:faPkg:config"
              >设置</hite-button
            >
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'state'"
              :style="'color:' + getStateColor(data.row.state)"
            >
              {{ data.row.state === 'NEVER'? '未分析': data.row.state === 'DONE'? '已分析': '分析中(' + data.row.runningCount + ')'}}
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="设置" :visible.sync="dialogSettingVisible" width="400px" @close="closeSettingDialog">
      <div class="dialog-wrapper" v-loading="settingLoading">
        <hite-form :model="settingForm" :rules="settingRules" label-position="right" label-width="60px"
          ref="settingForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="启用">
              <hite-switch v-model="settingForm.enable" active-text="打开" inactive-text="关闭"></hite-switch>
            </hite-form-item>
            <hite-form-item label="地址" prop="path">
              <hite-input v-model="settingForm.path" maxlength="255" placeholder="请输入"></hite-input>
            </hite-form-item>
            <hite-form-item label="密钥" prop="secretKey">
              <hite-input-password v-model="settingForm.secretKey" placeholder="请输入"></hite-input-password>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSettingDialog">取消</hite-button>
        <hite-button @click="testSetting" :loading="settingLoading">测试</hite-button>
        <hite-button @click="confirmSetting" :loading="settingLoading">保存</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.faultAnalyzer-container {
}
</style>
