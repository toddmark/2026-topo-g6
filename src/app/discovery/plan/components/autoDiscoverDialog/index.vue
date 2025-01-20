<template>
  <div>
    <hite-dialog
      title="自动发现"
      :visible="innerVisible"
      width="800px"
      height="80%"
      @close="close"
    >
      <div style="padding: 2px 12px 2px 12px">
        <hite-form
          ref="discoverForm"
          :model="form"
          label-width="120px"
          :rules="rules"
        >
          <main class="content" style="padding: 12px 1px 1px 1px">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="采集器">
                  <sampling-select
                    v-model="form.samplingAppId"
                    @atom="startPlan"
                  ></sampling-select>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">取消</hite-button>
        <hite-button @click="startPlan">开始发现</hite-button>
      </div>
    </hite-dialog>

    <result-dialog
      v-if="resultCfg.visible"
      key="resultDialog"
      :visible="resultCfg.visible"
      :id="resultCfg.id"
      @close="closeResultDialog"
    ></result-dialog>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
