<template>
  <div class="container reportRuleEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-button type="primary" permission="report:rule:add" @click="reportRuleAdd">新增</hite-button>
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
                        active-color="#13ce66"
                        inactive-color="#ff4949"
                        active-value="1"
                        inactive-value="2"
                        active-text="启用"
                        inactive-text="停用">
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
                      <input v-model="form.reportTemplateId" type="hidden" />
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
            <hite-collapse-item title="执行信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="执行方式" prop="mode">
                      <hite-radio-group v-model="form.mode" enum="report_exec_mode">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="输出类型" prop="reportType">
                      <hite-checkbox-group v-model="outerExportType">
                        <hite-checkbox label="HTML" disabled>HTML</hite-checkbox>
                        <hite-checkbox label="WORD">Word</hite-checkbox>
                        <hite-checkbox label="EXCEL">Excel</hite-checkbox>
                        <hite-checkbox label="PDF">PDF</hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.mode == 2">
                  <hite-col :span="12">
                    <hite-form-item label="定时设置" prop="cron">
                      <hite-input v-model="form.cron" placeholder="请输入Cron表达式">
                        <div class="append-icon" slot="append" @click="cronPopover=true">
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-input>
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
                      <hite-radio-group v-model="form.cycleType" :options="cycleTypeOptions" @change="cycleTypeChange">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="范围" prop="startTime">
                      <!-- <hite-select v-model="form.num" :options="cycleOptions" placeholder="请选择"></hite-select> -->
                      <div class="time" v-if="form.cycleType != 'custom'">
                        <hite-select v-model="form.startDay" :options="form.cycleType == 'week'? weekOptions: monthOptions" v-if="form.cycleType == 'week' || form.cycleType == 'month'" style="width: 70px;"></hite-select>
                        <el-time-picker
                          v-model="form.startTime"
                          default-value="2023-01-01 00:00:00"
                          value-format="HH:mm:ss"
                          placeholder="开始时间"
                          class="time-picker"
                          >
                        </el-time-picker>
                        <div class="separator">--</div>
                        <hite-select v-model="form.endDay" :options="form.cycleType == 'week'? weekOptions: monthOptions" v-if="form.cycleType == 'week' || form.cycleType == 'month'" style="width: 70px;"></hite-select>
                        <el-time-picker
                          v-model="form.endTime"
                          default-value="2023-01-01 23:59:59"
                          value-format="HH:mm:ss"
                          placeholder="结束时间"
                          class="time-picker"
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
    <hite-dialog title="报表模板" :visible.sync="dialogReportTemplateVisible" width="1275px" height="80%">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getReportTemplateList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogReportTemplateVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmAccount">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="定时设置" :visible.sync="cronPopover" width="815px" height="80%">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <vcrontab @hide="cronPopover=false" @fill="changeCron" :expression="form.cron" class="cron-tab" :hideComponent="['year']"></vcrontab>
        </div>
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
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .cron-tab {
    color: #fff;
    ::v-deep {
      .el-tabs--border-card {
        border: 0 none;
      }
      .el-radio__label {
        color: #FFFFFF;
      }
      .el-radio__input.is-checked + .el-radio__label {
        color: #FFFFFF;
      }
      .el-input__inner {
        background-color: transparent;
        color: #909399;
      }
      .el-tabs__header {
        background: #2C303B;
        border-bottom: 1px solid #495778;
        margin-bottom: 0;
        .el-tabs__item {
          background: transparent;
          margin-left: 0 !important;
          border-bottom: 1px solid #495778;
          &:last-child {
            flex: 1;
          }
          &.is-active {
            background: transparent;
            border: 1px solid #495778;
            border-bottom: 1px solid #2C303B;
            border-top: 2px solid #147BF4;
            color: #fff;
          }
        }
      }
      .el-tabs__content {
        background: #363A43;
      }
      .popup-main {
        background: #363A43;
        .popup-result {
          border: 0 none;
          background: #424753;
          margin-top: 30px;
          .title {
            color: #fff;
            background: transparent;
            top: -30px;
            left: 0;
            margin: 0;
            text-align: left;
          }
        }
        table span {
          background: #21242C;
          border: 1px solid #495778;
          border-radius: 2px;
        }
        .pop_btn {
          text-align: right;
          .el-button--warning {
            background: #5F6B7A;
            border: 1px solid #5F6B7A;
          }
        }
      }
      .el-input-number {
        .el-input {
          background: #21242C;
        }
      }
    }
  }
  
</style>