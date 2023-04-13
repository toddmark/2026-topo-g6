<template>
  <div class="container moTemplate-container">
    <left-right-template
      :leftWidth="284"
      height="100%"
      containerBackGroundColor="#14161A"
    >
      <div class="leftsideBody" slot="leftside">
        <resource-tree 
          :nodeClick="moNodeClick"
          ref="resourceTree"
          @getFirstLeaf="getFirstLeaf"
        />
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="right-top">
          <div class="select-template" v-if="mode === 'review'">
            <label>监控模板</label>
            <hite-select v-model="form.id" :options="templateOptions" placeholder="请选择" @change="templateChange"></hite-select>
          </div>
          <div class="btns-wrapper">
            <hite-button type="primary" v-if="mode == 'add' || mode == 'edit'" permission="monitor:template:add" @click="saveMoTemplate">保存</hite-button>
            <hite-button type="primary" v-if="mode == 'review' || mode == 'edit'" permission="monitor:template:add" @click="toAdd">新增</hite-button>
            <hite-button type="primary" v-if="mode == 'review' && form.id != null" permission="monitor:template:add" @click="toEdit">编辑</hite-button>
            <hite-button type="primary" v-if="(mode == 'review' || mode == 'edit') && form.id != null" permission="monitor:template:add" @click="setToDefault">设为缺省</hite-button>
          </div>
        </div>
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
            <hite-collapse v-model="activeNames">
              <hite-collapse-item title="基本信息" name="1">
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="监控模板"  prop="label">
                        <hite-input v-model="form.label" :placeholder="mode!='review'? '请输入':''" :readonly="mode=='review'"></hite-input>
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
                      <hite-form-item label="资源类型" prop="resourceClass">
                        <cas-cader
                          v-model="form.resourceClass"
                          :root="root"
                          disabled
                        ></cas-cader>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="缺省" prop="isDefault">
                        <hite-checkbox v-model="form.isDefault" :disabled="mode=='review'"></hite-checkbox>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-form-item label="描述">
                      <hite-input
                        type="textarea"
                        :rows="2"
                        :placeholder="mode!='review'? '请输入':''"
                        v-model="form.description"
                        :readonly="mode=='review'">
                      </hite-input>
                    </hite-form-item>
                  </hite-row>
                </main> 
              </hite-collapse-item>
              <hite-collapse-item title="指标信息" name="2">
                <main class="content">
                  <hite-form-item label="指标" prop="indicators">
                    <hite-static-table ref="indicatorTable" :config="mode == 'review'? indicatorTableConfig: indicatorTableConfigOp" v-model="indicatorPage" :disabled="mode === 'review'">
                      <template v-slot:row="scope">
                        <a v-if="scope.column.name == 'label'" @click="$router.push({name: 'metricsDetail', query:{ selectClass: form.resourceClass } , params:{id: scope.row.indicatorId}})" style="color:#18AFFF">{{ scope.row.label }}</a>
                      </template>
                      <template v-slot:expand="expand">
                        <div style="border: 1px solid #20242f;background: #2C303B;">
                          <div class="a-wrapper">
                            <a
                              @click="selectRules(expand.row.indicator)"
                              style="margin-left: 12px; color: #39adff"
                            >
                              <svg-icon
                                icon-class="select-blue"
                                style="width: 16px; height: 16px"
                                class-name="select-blue"
                              /><span style="margin-left: 4px">选择</span></a
                            >
                            <a
                              @click="newRules(expand.row.indicator)"
                              style="margin-left: 12px; color: #39adff"
                            >
                              <svg-icon
                                icon-class="add"
                                style="width: 16px; height: 16px"
                                class-name="add"
                              /><span style="margin-left: 4px">新增</span></a
                            >
                          </div>
                          <hite-static-table ref="alarmRuleTable" :config="alarmRuleTableConfig" v-model="alarmRulePage[expand.row.indicator]">
                            <template v-slot:row="data">
                              <hite-enum
                                v-if="data.column.name === 'level'"
                                :class="getLevelStatusColor(data.row.level)"
                                :value="data.row.level"
                                enum="monitor_detector_level"
                              ></hite-enum>
                            </template>
                          </hite-static-table>
                        </div>
                      </template>
                    </hite-static-table>
                  </hite-form-item>
                </main>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="高级设置" :visible.sync="dialogSetIndicatorVisible" width="560px" height="336px" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <hite-form :model="tempData" :rules="indicatorRules" label-position="left" label-width="80px" ref="indicatorForm" class="passwd-content-form">
            <hite-row>
              <hite-form-item label="采样频率" prop="interval">
                <hite-select v-model="tempData.interval" enum="monitor_sampling_interval" :ignore="[0]"></hite-select>
              </hite-form-item>
            </hite-row>
            <hite-row>
              <hite-form-item label="重试次数" prop="retries">
                <el-input-number v-model="tempData.retries" controls-position="right"></el-input-number>
              </hite-form-item>
            </hite-row>
            <hite-row>
              <hite-form-item label="重试频率" prop="retryInterval">
                <hite-select v-model="tempData.retryInterval" enum="monitor_sampling_interval"></hite-select>
              </hite-form-item>
            </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogSetIndicatorVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmSetIndicator">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="告警规则" :visible.sync="dialogRulesVisible" width="1275px" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper" v-if="dialogRulesVisible">
        <div class="account-table">
          <hite-main-table ref="selectRulesTable" v-model="selectRulesTableConfig" :page="selectRulesPage" @load="getRulesPage">
            <template v-slot:row="data">
              <hite-enum
                v-if="data.column.name === 'level'"
                :class="getLevelStatusColor(data.row.level)"
                :value="data.row.level"
                enum="monitor_detector_level"
              ></hite-enum>
              <hite-checkbox v-if="data.column.name =='manualRecover'" v-model="data.row.manualRecover" disabled></hite-checkbox>
              <a @click="$router.push({name: 'metricsDetail', query:{ selectClass: config.resourceClass } , params:{id: data.row.indicatorId}})" style="color:#18AFFF" v-if="data.column.name =='indicator'">{{ data.row.indicator}}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogRulesVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmRules">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.moTemplate-container {
  .search-wrapper {
    display: flex;
    align-items: center;
    margin-bottom: 11px;
    .el-icon {
      font-size: 16px;
      padding: 5px;
      margin-left: 5px;
    }
  }
  .left-flexible-wrapper {
    .filter-tree {
      background-color: transparent;
    }
  }

  .menuSideTop {
    // width: 259px;
    height: 48px;
    background: #3a5a98;
    border-radius: 0px 0px 0px 0px;
    opacity: 1;

    font-size: 14px;
    font-weight: 400;
    color: #ffffff;
    line-height: 22px;
    padding-top: 11px;
    padding-left: 24px;
  }
  .a-wrapper {
    line-height: 36px;
  }
  .right-top {
    display: flex;
    justify-content: flex-start;
    .select-template {
      display: flex;
      justify-content: flex-start;
      padding-right: 8px;
      label {
        white-space: nowrap;
        font-size: 14px;
        font-weight: 400;
        color: #FFFFFF;
        line-height: 32px;
        height: 32px;
        margin-right: 8px;
      }
    }
  }
  .right-flexible-wrapper {
  }
  .urgency {
    color: #F84040;
  }
  .senior {
    color: #AC2DE9;
  }
  .lurgency {
    color: #F88240;
  }
  .general {
    color: #F2EB40;
  }
  .hint {
    color: #44B2FF;
  }
}
</style>