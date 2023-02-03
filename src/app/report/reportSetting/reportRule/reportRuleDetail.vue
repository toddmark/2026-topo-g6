<template>
  <div class="container reportRuleDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="规则名称" prop="name">
                      <hite-input v-model="form.name" readonly="readonly"></hite-input>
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
                        inactive-color="#ff4949"
                        disabled
                        >
                      </el-switch>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="报表类型" prop="reportType">
                      <el-select v-model="form.reportType" disabled>
                        <el-option label="ERP报表" value="ERP"></el-option>
                      </el-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="报表模板" prop="reportTemplateId">
                      <hite-input :value="reportTemplateName" readonly="readonly"></hite-input>
                      <input v-model="form.reportTemplateId" type="hidden" />
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" readonly="readonly"></hite-input>
                    </hite-form-item>
                </el-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="执行信息" name="2">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="执行方式">
                      <hite-radio-group v-model="form.mode" disabled>
                        <hite-radio label="0">定时</hite-radio>
                        <hite-radio label="1">人工</hite-radio>
                      </hite-radio-group>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12" v-if="form.mode == 0">
                    <hite-form-item label="定时设置">
                      <hite-input :value="form.cron" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="输出类型" prop="exportType">
                      <el-checkbox-group v-model="outerExportType" disabled>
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
                      <hite-radio-group v-model="form.cycleType" disabled>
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
                      <el-select v-model="form.num" disabled>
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
</div>

</template>

<script src="./reportRuleDetail.js">

</script>

<style lang="scss" scoped>
  .reportRuleDetail-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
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