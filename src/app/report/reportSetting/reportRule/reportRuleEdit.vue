<template>
  <div class="container reportRuleEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-button type="primary" @click="reportRuleAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="规则名称" prop="name">
                      <hite-input v-model="form.name"></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="标记">
                      <el-select v-model="form.flag" disabled>
                        <el-option label="系统" value="1"></el-option>
                        <el-option label="自定义" value="2"></el-option>
                      </el-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="管理状态">
                      <el-switch
                        v-model="enableSwitch"
                        active-color="#13ce66"
                        inactive-color="#ff4949">
                      </el-switch>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="报表类型" prop="reportType">
                      <el-select v-model="form.reportType">
                        <el-option label="ERP报表" value="ERP"></el-option>
                      </el-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="报表模板" prop="reportTemplateId">
                      <hite-input :value="reportTemplateName" readonly="readonly">
                        <hite-button class="icon-search" slot="append" icon="el-icon-search" @click="openReportTemplateDialog"></hite-button>
                      </hite-input>
                      <input v-model="form.reportTemplateId" type="hidden" />
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea"></hite-input>
                    </hite-form-item>
                </el-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="执行信息" name="2">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="执行方式">
                      <hite-radio-group v-model="form.mode">
                        <hite-radio label="0">定时</hite-radio>
                        <hite-radio label="1">人工</hite-radio>
                      </hite-radio-group>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12" v-if="form.mode == 0">
                    <hite-form-item label="定时设置">
                      <hite-input :value="form.cron" readonly="readonly">
                        <i slot="suffix" class="el-input__icon el-icon-date" @click="cronPopover=true"></i>
                      </hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="输出类型" prop="exportType">
                      <el-checkbox-group v-model="outerExportType">
                        <el-checkbox label="word">Word</el-checkbox>
                        <el-checkbox label="excel">Excel</el-checkbox>
                        <el-checkbox label="pdf">PDF</el-checkbox>
                      </el-checkbox-group>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="统计周期" name="3">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="周期">
                      <!-- <el-radio-group v-model="form.cycleType">
                        <el-radio label="day">日</el-radio>
                        <el-radio label="week">周</el-radio>
                        <el-radio label="month">月</el-radio>
                        <el-radio label="quarter">季</el-radio>
                        <el-radio label="year">年</el-radio>
                      </el-radio-group> -->
                      <hite-radio-group v-model="form.cycleType">
                        <hite-radio label="day">日</hite-radio>
                        <hite-radio label="week">周</hite-radio>
                        <hite-radio label="month">月</hite-radio>
                        <hite-radio label="quarter">季</hite-radio>
                        <hite-radio label="year">年</hite-radio>
                      </hite-radio-group>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="范围">
                      <el-select v-model="form.num">
                        <el-option :label="'当' + (form.cycleType == 'day'? '日': form.cycleType == 'week'? '周': form.cycleType == 'month'? '月': form.cycleType == 'quarter'? '季': '年') + '(0)'" :value="0"></el-option>
                        <el-option :label="'前一' + (form.cycleType == 'day'? '日': form.cycleType == 'week'? '周': form.cycleType == 'month'? '月': form.cycleType == 'quarter'? '季': '年') + '(1)'" :value="1"></el-option>
                        <el-option :label="'前两' + (form.cycleType == 'day'? '日': form.cycleType == 'week'? '周': form.cycleType == 'month'? '月': form.cycleType == 'quarter'? '季': '年') + '(2)'" :value="2"></el-option>
                      </el-select>
                    </hite-form-item>
                  </el-col>

                </el-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="报表模板" :visible.sync="dialogReportTemplateVisible" width="1275px" height="80%" append-to-body>
      <div class="dialog-wrapper">
        <div class="account-table">
          <el-table
            :data="reportTemplateTableData"
            :header-cell-style="headerrowClass"
            :highlight-current-row="true"
            :row-key="getRowKeys"
            @row-click="rowClick"
            ref="reportTemplateTable"
            border
          >
            <el-table-column
              prop="name"
              label="模板名称"
              width="183"
              min-width="50"
              class-name="blue-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="version"
              label="模板版本"
              width="183"
              min-width="50"
              class-name="blue-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="source"
              label="模板来源"
              width="183"
              min-width="50"
              class-name="blue-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="description"
              label="描述"
              width="262"
              min-width="70"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="flag"
              label="标记"
              width="183"
              min-width="50"
              label-class-name="label-column"
            >
              <template v-slot="scope">
                {{ scope.row.dicType == '1'? '系统': '自定义' }}
              </template>
            </el-table-column>
            <el-table-column
              prop="updatedTime"
              label="更新时间"
              width="183"
              min-width="50"
              label-class-name="label-column"
            >
            </el-table-column>
          </el-table>
        </div>
        <div class="pagination">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="reportTemplateCurrentPage"
            :page-sizes="reportTemplatePageSizes"
            :page-size="reportTemplatePageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="reportTemplateTotalCount"
            popper-class="select_bottom"
          >
          </el-pagination>
        </div>
        <div class="handle-box">
          <hite-button class="button-before" @click="confirmAccount">
            <span class="fonts-add"> 提交 </span>
          </hite-button>
        </div>
      </div>
    </hite-dialog>
    <hite-dialog title="定时设置" :visible.sync="cronPopover" width="815px" height="80%" append-to-body>
      <div class="dialog-wrapper">
        <vcrontab @hide="cronPopover=false" @fill="changeCron" :expression="form.cron" class="cron-tab"></vcrontab>
      </div>
    </hite-dialog>
</div>

</template>

<script src="./reportRuleEdit.js">

</script>

<style lang="scss" scoped>
  .reportRuleEdit-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .cron-tab {
    ::v-deep {
      .el-radio__label {
        color: #909399;
      }
      .el-radio__input.is-checked + .el-radio__label {
        color: #1890ff;
      }
      .el-input__inner {
        background-color: transparent;
        color: #909399;
      }
    }
  }
  .account-table {
      margin-left: 24px;
      margin-right: 24px;
      flex: 1;
      overflow: auto;
  }
  
  .table_first {
      color: #1890FF;
  }
  
  //按钮部分
  .button-before {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #147BF4;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
      border: 1px solid #1890FF;
  }
  
  
  .button-before:focus {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .button-before:hover {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .fonts-add {
      width: 24px;
      height: 18px;
      font-size: 12px;
      font-family: PingFang SC-Regular, PingFang SC;
      font-weight: 400;
      color: #FFFFFF;
      line-height: 18px;
  }
</style>