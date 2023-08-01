<template>
  <div class="container reportRuleEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-permission-button type="primary" permission="report:rule:add" @click="reportRuleAdd">新增</hite-permission-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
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
                          <svg-icon
                            icon-class="select"
                            style="width: 16px; height: 16px"
                            class-name="icon-search"
                          />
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
                    <hite-form-item label="执行方式">
                      <hite-radio-group v-model="form.mode" enum="report_exec_mode">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.mode == 2">
                    <hite-form-item label="定时设置">
                      <hite-input v-model="form.cron" placeholder="请输入Cron表达式">
                        <div class="append-icon" slot="append" @click="cronPopover=true">
                          <i slot="suffix" class="el-input__icon el-icon-date"></i>
                        </div>
                      </hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="输出类型" prop="reportType">
                      <hite-checkbox-group v-model="outerExportType">
                        <hite-checkbox label="WORD">Word</hite-checkbox>
                        <hite-checkbox label="EXCEL">Excel</hite-checkbox>
                        <hite-checkbox label="PDF">PDF</hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="统计周期" name="3">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="周期">
                      <hite-radio-group v-model="form.cycleType" enum="report_cycle_type">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="范围" prop="num">
                      <hite-select v-model="form.num" :options="cycleOptions" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="报表模板" :visible.sync="dialogReportTemplateVisible" width="1275px" height="80%" destroy-on-close>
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
    <hite-dialog title="定时设置" :visible.sync="cronPopover" width="815px" height="80%" @close="cronPopover=false" destroy-on-close>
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
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    .echarts-container {
      background: #fff;
      width: 100%;
      border: 1px solid #1890ff;
      position: relative;
    }
    .table-wrapper {
      height: 100%;
      overflow: auto;
    }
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
      .el-input-number__decrease, .el-input-number__increase {
        background: #21242C;
        border-color: #556487;
      }
      .el-input-number {
        .el-input {
          background: #21242C;
        }
      }
    }
  }
  
</style>