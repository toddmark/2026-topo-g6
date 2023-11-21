<template>
  <hite-form v-model="act.params" label-width="120px" :disabled="act.started">
    <hite-row :span="24" :gutter="20" style="margin-right: 25px">
      <hite-col :span="12">
        <hite-form-item label="采集器">
          <sampling-select v-model="samplingId"></sampling-select>
        </hite-form-item>
      </hite-col>
    </hite-row>
    <hite-row :span="24" :gutter="20" style="margin-right: 25px" v-if="act.tool.name == 'ping'">
      <hite-col :span="12">
        <hite-form-item label="IP/域名">
          <hite-input v-model="act.params.ipAddress" maxlength="20" placeholder="请输入" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="超时时间(秒)">
          <el-input-number v-model="act.params.packageTimeout" :min="1" :max="5" controls-position="right"
            placeholder="请输入" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="包数量">
          <el-input-number v-model="act.params.packageCount" :min="1" :max="100" controls-position="right"
            placeholder="请输入" />
        </hite-form-item>
      </hite-col>
      <hite-col :span="12">
        <hite-form-item label="包大小(字节)">
          <el-input-number v-model="act.params.packageSize" :min="10" :max="1000" controls-position="right"
            placeholder="请输入" />
        </hite-form-item>
      </hite-col>
    </hite-row>
    <hite-row :span="24" :gutter="20" style="margin-right: 25px">
      <hite-col :span="24">
        <hite-form-item label="执行结果">
          <div style="background-color: rgba(23, 23, 23, 1); height: 250px; width: 100%; overflow:auto;">
            <span style="overflow-wrap: break-word; color: rgba(255, 255, 255, 1);
                    font-size: 14px; font-family: PingFang SC-Regular; font-weight: NaN; 
                    text-align: left; line-height: 22px;" v-html="act.result"></span>
            <div id="message_end" style="height: 1px;"></div>
          </div>
        </hite-form-item>
      </hite-col>
    </hite-row>
  </hite-form>
</template>

<script src="./ping.js">
</script>

<style lang="scss">
</style>