<template>
  <div class="container reportRuleEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-button type="primary" @click="reportRuleAdd">新增</hite-button>
        <hite-button type="primary" @click="previewReportTemplate">预览</hite-button>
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
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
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
                    <hite-form-item label="报表类型" prop="category">
                      <hite-select v-model="form.category" enum="report_category"></hite-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="报表模板" prop="reportTemplateId">
                      <hite-input :value="reportTemplateName" readonly="readonly">
                        <svg-icon
                          icon-class="select"
                          slot="append"
                          style="width: 16px; height: 16px"
                          class-name="icon-search"
                          @click="openReportTemplateDialog"
                        />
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
                      <hite-radio-group-enum v-model="form.mode" enum="report_exec_mode">
                      </hite-radio-group-enum>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12" v-if="form.mode == 2">
                    <hite-form-item label="定时设置">
                      <hite-input :value="form.cron" readonly="readonly">
                        <i slot="suffix" class="el-input__icon el-icon-date" @click="cronPopover=true"></i>
                      </hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="输出类型" prop="reportType">
                      <hite-checkbox-group v-model="outerExportType">
                        <hite-checkbox label="WORD">Word</hite-checkbox>
                        <hite-checkbox label="EXCEL">Excel</hite-checkbox>
                        <hite-checkbox label="PDF">PDF</hite-checkbox>
                      </hite-checkbox-group>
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
                      <hite-radio-group-enum v-model="form.cycleType" enum="report_cycle_type">
                      </hite-radio-group-enum>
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
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="version"
              label="模板版本"
              width="183"
              min-width="50"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="source"
              label="模板来源"
              width="183"
              min-width="50"
              label-class-name="label-column"
            >
              <template slot-scope="scope">
                <hite-enum :value="scope.row.source" enum="report_temp_source" ></hite-enum>
              </template>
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
                <hite-enum :value="scope.row.flag" :enum="'system_flag'" ></hite-enum>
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
    <hite-dialog title="定时设置" :visible.sync="cronPopover" width="815px" height="80%" append-to-body @close="cronPopover=false">
      <div class="dialog-wrapper">
        <vcrontab @hide="cronPopover=false" @fill="changeCron" :expression="form.cron" class="cron-tab"></vcrontab>
      </div>
    </hite-dialog>
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="80%" height="80%" append-to-body>
      <div class="dialog-wrapper">
        <div class="echarts-container">
          <grid-layout
            :layout.sync="layout"
            :col-num="colNum"
            :row-height="rowHeight"
            :vertical-compact="false"
            :use-css-transforms="true"
            :is-draggable="false"
            :is-resizable="false"
            :margin="[0, 0]"
            >
            <grid-item v-for="(item, index) in layout"
              :x="item.x"
              :y="item.y"
              :w="item.w"
              :h="item.h"
              :i="item.i"
              :key="item.i">
              <span v-if="elements[index].type=='text'">{{ elements[index].data? elements[index].data: " " }}</span>
              <pie-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='pieChart'"/>
              <bar-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='barChart'"/>
              <line-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='lineChart'"/>
              <div v-if="elements[index].type=='table'" class="table-wrapper">
                <el-table
                  :data="elements[index].dataSourceExpression"
                  :header-cell-style="headerrowClass"
                  ref="accountTable"
                  border
                >
                  <el-table-column
                    v-for="(item, index) in elements[index].propLabel"
                    :key="index"
                    :prop="item.prop"
                    :label="item.label"
                    label-class-name="label-column"
                  >
                  </el-table-column>
                </el-table>
              </div>
            </grid-item>
          </grid-layout>
        </div>
        <div class="handle-box">
          <hite-button class="button-before" @click="dialogPreviewVisible=false">
            <span class="fonts-add"> 关闭 </span>
          </hite-button>
        </div>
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