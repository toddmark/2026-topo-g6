<template>
  <div class="container alarmRuleDetail-container">
    <hite-no-data v-if="status == 404" info="规则已删除!"></hite-no-data>
    <section class="main-collapse-wrapper" v-else>
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button key="edit" permission="monitor:alarmRule:edit" v-if="!form.enable" @click="goEdit">编辑</hite-button>
        <hite-button key="add" @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警规则" prop="label">
                      <hite-input v-model="form.label" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级" prop="level">
                      <alarm-input  v-model="form.level" disabled />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警类型" prop="type">
                      <hite-select v-model="form.type" enum="monitor_detector_type" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警延迟">
                      <!-- <el-input-number v-model="form.alarmDelay" controls-position="right" disabled></el-input-number> -->
                      <hite-select v-model="form.alarmDelay" :options="delayOptions" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="恢复延迟" prop="recoverDelay">
                      <!-- <el-input-number v-model="form.recoverDelay" controls-position="right" disabled></el-input-number> -->
                      <hite-select v-model="form.recoverDelay" :options="delayOptions" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="监控规则" prop="templates">
                      <hite-select v-model="form.templates" :options="templateOptions" multiple disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <!-- <hite-col :span="12">
                    <hite-form-item label="人工恢复" prop="manualRecover">
                      <hite-checkbox v-model="form.manualRecover" disabled></hite-checkbox>
                    </hite-form-item>
                  </hite-col> -->
                  <hite-col :span="12">
                    <hite-form-item label="规则状态">
                      <hite-switch v-model="form.enable"
                        active-text="启用"
                        inactive-text="停用"
                        disabled
                        >
                      </hite-switch>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警名称">
                      <hite-input v-model="form.messageFormat" disabled />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="告警信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="指标名称" prop="indicator">
                      <hite-input :value="form.indicator?form.indicator.label: ''" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.indicator !=null && form.indicator != ''">
                  <hite-form-item label="参数设置" prop="expressions">
                    <hite-filter-panel
                      v-model="form.expressions"
                      :columns="columns"
                      :headerTitles="[
                        '参数',
                        '指标项名称',
                        '比较符',
                        '阈值',
                        '关联条件',
                      ]"
                      :headerTitlesMap="{ thresholdSource: '阈值来源', unit: '单位' }"
                      :resourceClass="form.resourceClass"
                      readonly
                      use-params-select
                    ></hite-filter-panel>
                  </hite-form-item>
                </hite-row>
                <hite-row v-if="form.indicator !=null && form.indicator != '' && form.resourceClass != 'Link' && form.resourceClass != 'PhysicalLink'">
                  <hite-col :span="12">
                    <hite-form-item label="参考指标" prop="snapshotIndicator">
                      <hite-input :value="form.snapshotIndicator?form.snapshotIndicator.label: ''" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="恢复信息" name="3">
              <main class="content">
                <hite-form-item label="恢复信息">
                  <hite-radio-group v-model="form.customRecover" disabled>
                    <el-radio :label="false">不满足告警条件</el-radio>
                    <el-radio :label="true">自定义</el-radio>
                  </hite-radio-group>
                </hite-form-item>
                <hite-form-item label="参数设置" prop="recoverExpressions" v-if="form.customRecover && form.indicator !=null && form.indicator != ''">
                  <hite-filter-panel
                    v-model="form.recoverExpressions"
                    :columns="columns"
                    :headerTitles="[
                      '参数',
                      '指标项名称',
                      '比较符',
                      '阈值',
                      '关联条件',
                    ]"
                    :headerTitlesMap="{ thresholdSource: '阈值来源', unit: '单位' }"
                    :resourceClass="form.resourceClass"
                    readonly
                    use-params-select
                  ></hite-filter-panel>
                </hite-form-item>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="故障分析" name="4">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="故障分析器" prop="faPkg">
                      <hite-input :value="form.faPkg?form.faPkg.label: ''" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="通知方式" name="5">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="通知方式名称" prop="noticeMethodId" key="noticeMethodId">
                      <hite-select
                        v-model="form.noticeMethodId"
                        :options="noticeMethodOptions"
                        placeholder=""
                        disabled
                        clearable
                        filterable
                        default-first-option
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="isVideoInspect" :span="12">
                    <hite-form-item label="告警驱动">
                      <hite-select
                        v-model="form.alarmEvent"
                        enum="perf_video_alarm_event"
                        placeholder="请选择"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./alarmRuleDetail.js">
</script>

<style lang="scss" scoped>
.alarmRuleDetail-container {

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
}
</style>
