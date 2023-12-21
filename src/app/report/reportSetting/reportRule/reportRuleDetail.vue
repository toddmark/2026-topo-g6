<template>
  <div class="container reportRuleDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" permission="report:rule:edit" v-if="form.enable=='2'" @click="goEdit">编辑</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="100px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="规则名称" prop="name">
                      <hite-input v-model="form.name" readonly="readonly"></hite-input>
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
                    <hite-form-item label="报表类型" prop="category">
                      <hite-select v-model="form.category" enum="report_category" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="管理状态">
                      <hite-switch
                        v-model="form.enable"
                        active-color="#13ce66"
                        inactive-color="#ff4949"
                        active-value="1"
                        inactive-value="2"
                        active-text="启用"
                        inactive-text="停用"
                        disabled>
                      </hite-switch>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="报表模板" prop="reportTemplateId">
                      <hite-input :value="reportTemplateName" readonly="readonly"></hite-input>
                      <input v-model="form.reportTemplateId" type="hidden" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" readonly="readonly"></hite-input>
                    </hite-form-item>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="执行信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="执行方式">
                      <hite-radio-group v-model="form.mode" enum="report_exec_mode" disabled>
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="输出类型" prop="reportType">
                      <hite-checkbox-group v-model="outerExportType" disabled>
                        <hite-checkbox label="HTML">HTML</hite-checkbox>
                        <hite-checkbox label="WORD">Word</hite-checkbox>
                        <hite-checkbox label="EXCEL">Excel</hite-checkbox>
                        <hite-checkbox label="PDF">PDF</hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.mode == 2">
                  <hite-col :span="12">
                    <hite-form-item label="定时设置">
                      <hite-input :value="form.cron" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="统计周期" name="3">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="周期" prop="cycleType">
                      <hite-radio-group v-model="form.cycleType" :options="cycleTypeOptions" disabled>
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="范围" prop="startTime">
                      <div class="time" v-if="form.cycleType != 'custom'">
                        <hite-select v-model="form.startDay" :options="form.cycleType == 'week'? weekOptions: monthOptions" disabled v-if="form.cycleType == 'week' || form.cycleType == 'month'" style="width: 70px;"></hite-select>
                        <el-time-picker
                          v-model="form.startTime"
                          default-value="2023-01-01 00:00:00"
                          value-format="HH:mm:ss"
                          placeholder="开始时间"
                          class="time-picker"
                          disabled
                          >
                        </el-time-picker>
                        <div class="separator">--</div>
                        <hite-select v-model="form.endDay" :options="form.cycleType == 'week'? weekOptions: monthOptions" disabled v-if="form.cycleType == 'week' || form.cycleType == 'month'" style="width: 70px;"></hite-select>
                        <el-time-picker
                          v-model="form.endTime"
                          default-value="2023-01-01 23:59:59"
                          value-format="HH:mm:ss"
                          placeholder="结束时间"
                          class="time-picker"
                          disabled
                          >
                        </el-time-picker>
                      </div>
                      <div class="time" v-else>
                        <el-date-picker
                          v-model="form.startTime"
                          type="datetime"
                          :picker-options="startPickerOptions"
                          default-time="00:00:00"
                          format="yyyy-MM-dd HH:mm:ss"
                          value-format="yyyy-MM-dd HH:mm:ss"
                          placeholder="开始时间"
                          class="time-picker"
                          disabled
                          >
                        </el-date-picker>
                        <div class="separator">--</div>
                        <el-date-picker
                          v-model="form.endTime"
                          type="datetime"
                          :picker-options="endPickerOptions"
                          default-time="23:59:59"
                          format="yyyy-MM-dd HH:mm:ss"
                          value-format="yyyy-MM-dd HH:mm:ss"
                          placeholder="结束时间"
                          class="time-picker"
                          disabled
                          >
                        </el-date-picker>
                      </div>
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

<script src="./reportRuleDetail.js">

</script>

<style lang="scss" scoped>
  .reportRuleDetail-container {
    .time {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .time-picker {
        flex: 1;
      }
      .separator {
        color: var(--basic-font-color);
        padding-left: 2px;
        padding-right: 2px;
      }
    }
  }
  
</style>