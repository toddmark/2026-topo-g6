<template>
  <div class="container reportRuleEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="save" :disabled="!unsave">保存</hite-button>
        <hite-button permission="report:rule:add" @click="reportRuleAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="100px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="规则名称" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入"></hite-input>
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
                      <hite-select v-model="form.category" enum="report_category" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="管理状态">
                      <hite-switch
                        v-model="form.enable"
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
                      <hite-input :value="reportTemplateName" placeholder="请选择">
                        <div class="append-icon" slot="append" @click="openReportTemplateDialog">
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" placeholder="请输入"></hite-input>
                    </hite-form-item>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="报表周期" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="周期" prop="cycleType">
                      <hite-radio-group v-model="form.cycleType" :options="cycleTypeOptions" @change="cycleTypeChange">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.cycleType == 'custom'">
                    <hite-form-item label="范围" prop="startTime">
                      <!-- <div class="time" v-if="form.cycleType != 'custom'">
                        <hite-select v-model="form.startDay" :options="form.cycleType == 'week'? weekOptions: monthOptions" v-if="form.cycleType == 'week' || form.cycleType == 'month'" style="width: 70px; margin-right: 4px;"></hite-select>
                        <el-time-picker
                          v-model="form.startTime"
                          default-value="2023-01-01 00:00:00"
                          value-format="HH:mm:ss"
                          placeholder="开始时间"
                          class="time-picker"
                          >
                        </el-time-picker>
                        <div class="separator">至</div>
                        <hite-select v-model="form.endDay" :options="form.cycleType == 'week'? weekOptions: monthOptions" v-if="form.cycleType == 'week' || form.cycleType == 'month'" style="width: 70px; margin-right: 4px;"></hite-select>
                        <el-time-picker
                          v-model="form.endTime"
                          default-value="2023-01-01 23:59:59"
                          value-format="HH:mm:ss"
                          placeholder="结束时间"
                          class="time-picker"
                          >
                        </el-time-picker>
                      </div> -->
                      <div class="time">
                        <el-date-picker
                          v-model="form.startTime"
                          type="datetime"
                          :picker-options="startPickerOptions"
                          default-time="00:00:00"
                          format="yyyy-MM-dd HH:mm:ss"
                          value-format="yyyy-MM-dd HH:mm:ss"
                          placeholder="开始时间"
                          class="time-picker"
                          >
                        </el-date-picker>
                        <div class="separator">至</div>
                        <el-date-picker
                          v-model="form.endTime"
                          type="datetime"
                          :picker-options="endPickerOptions"
                          default-time="23:59:59"
                          format="yyyy-MM-dd HH:mm:ss"
                          value-format="yyyy-MM-dd HH:mm:ss"
                          placeholder="结束时间"
                          class="time-picker"
                          >
                        </el-date-picker>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="资源参数" name="3">
              <main class="content">
                <hite-row v-if="form.reportTemplateId != null && selectedTemplate != null && selectedTemplate.paramsList != null && selectedTemplate.paramsList.filter(param => param.type !== 'hidden').length > 0 && showParams">
                  <hite-col :span="param.cols? param.cols: 12" v-for="(param, index) in selectedTemplate.paramsList" :key="index">
                    <hite-form-item :label="param.label" :prop="'params.' + param.name">
                      <resource-meta
                        v-model="form.params[param.name]"
                        :root="param.meta && param.meta.split(',').length > 0? '': param.meta"
                        :multiple="param.multiple"
                        :childFilter="childFilter[param.name]"
                        v-if="param.type == 'ResourceClass'"
                      ></resource-meta>
                      <resource-picker
                        v-model="form.params[param.name]"
                        :meta="param.meta && param.meta.split(',').length > 0? '': param.meta"
                        :multiple="param.multiple"
                        :filters="filters[param.name]"
                        v-else-if="param.type == 'Resource'"
                      ></resource-picker>
                      <hite-input v-model="form.params[param.name]" placeholder="请输入" v-else-if="param.type == 'String'"></hite-input>
                      <hite-input-number v-model="form.params[param.name]" controls-position="right" v-else-if="param.type == 'Number'"></hite-input-number>
                      <el-date-picker
                        v-model="form.params[param.name]"
                        type="datetime"
                        placeholder="请选择"
                        v-else-if="param.type == 'Date'"
                        >
                      </el-date-picker>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="报表通知" name="4">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="通知方式" prop="noticeMethodId">
                      <hite-select v-model="form.noticeMethodId" :options="noticeMethodOption" first></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="报表模板" :visible.sync="dialogReportTemplateVisible" width="1275px" height="80%" @close="dialogReportTemplateVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getReportTemplateList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogReportTemplateVisible = false">取消</hite-button>
        <hite-button @click="confirmReportTemplate">确定</hite-button>
      </div>
    </hite-dialog>
</div>

</template>

<script src="./reportRuleEdit.js">

</script>

<style lang="scss" scoped>
  .reportRuleEdit-container {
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