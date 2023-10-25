<template>
  <div class="container moTemplate-container">
    <left-right-template
      :leftWidth="260"
      height="100%"
    >
      <div class="leftsideBody" slot="leftside">
        <resource-tree 
          :nodeClick="moNodeClick"
          ref="resourceTree"
          @getFirstLeaf="getFirstLeaf"
        />
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="main-mask" v-if="loading">
          <p>没有模板</p>
        </div>
        <div class="right-top">
          <div class="select-template" v-show="mode === 'review'">
            <label>监控模板</label>
            <hite-select v-model="form.id" :options="templateOptions" placeholder="请选择" @change="templateChange"></hite-select>
          </div>
          <div class="btns-wrapper">
            <hite-button type="primary" v-if="mode == 'add' || mode == 'edit'" permission="monitor:template:add" @click="goBack">返回</hite-button>
            <hite-button type="primary" v-if="mode == 'add' || mode == 'edit'" permission="monitor:template:add" @click="saveMoTemplate">保存</hite-button>
            <hite-button class="to-add-btn" type="primary" v-if="mode == 'review' || mode == 'edit'" permission="monitor:template:add" @click="toAdd">新增</hite-button>
            <hite-button type="primary" v-if="mode == 'review' && form.id != null" permission="monitor:template:add" @click="toCopy">复制</hite-button>
            <hite-button type="primary" v-if="mode == 'review' && form.id != null" permission="monitor:template:add" @click="toEdit">编辑</hite-button>
            <hite-button type="primary" v-if="mode == 'review' && form.id != null && !form.isDefault" permission="monitor:template:add" @click="setToDefault">设为缺省</hite-button>
            <hite-button type="primary" v-if="form.id != null && !form.isDefault && form.flag === '1'" permission="monitor:template:add" @click="delMoTemplate">删除</hite-button>
          </div>
        </div>
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
            <hite-collapse>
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
                        <resource-meta
                          v-model="form.resourceClass"
                          :root="root"
                          disabled
                        ></resource-meta>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="缺省" prop="isDefault">
                        <hite-checkbox v-model="form.isDefault" disabled></hite-checkbox>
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
                  <hite-form-item label="通断配置" prop="onlineConfig">
                    <div class="simple-filter-panel">
                      <div style="flex: 1; overflow: hidden; text-overflow: ellipsis;">
                        <el-cascader
                          v-model="onlineValues"
                          :options="onlineOptions"
                          :disabled="mode=='review'"
                          clearable
                          :readonly="mode=='review'"
                          :props="{
                            checkStrictly: false,
                            emitPath: true,
                            expandTrigger: 'hover'
                          }"
                          :show-all-levels="true"
                          @change="onlineValuesChange"
                          popper-class="online-cascader"
                        >
                          <slot></slot>
                        </el-cascader>
                      </div>
                      <div style="width:120px; margin-left: 8px;">
                        <hite-select v-model="onlineComparison" :enum="'system_comparison'" :disabled="mode=='review'"></hite-select>
                      </div>
                      <div style="flex: 1; overflow: hidden; text-overflow: ellipsis; margin-left: 8px;">
                        <hite-input v-model="onlineParams" :readonly="mode=='review'"></hite-input>
                      </div>
                    </div>
                  </hite-form-item>
                  <hite-form-item label="指标" prop="indicators">
                    <hite-static-table ref="indicatorTable" v-if="showIndicatorTable" :config="mode == 'review'? indicatorTableConfig: indicatorTableConfigOp" v-model="indicatorPage" :disabled="mode === 'review'">
                      <template v-slot:row="scope">
                        <a v-if="scope.column.name == 'label'" @click="$router.push({name: 'metricsDetail', params:{selectClass: form.resourceClass, id: scope.row.indicatorId}})" style="color:#18AFFF">{{ scope.row.label }}</a>
                      </template>
                      <template v-slot:expand="expand">
                        <div>
                          <div class="a-wrapper" v-if="mode !== 'review'">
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
                              @click="newRules(expand.row.indicatorId, expand.row)"
                              style="margin-left: 12px; color: #39adff"
                            >
                              <svg-icon
                                icon-class="add"
                                style="width: 16px; height: 16px"
                                class-name="add"
                              /><span style="margin-left: 4px">新增</span></a
                            >
                          </div>
                          <hite-static-table ref="alarmRuleTable" :config="mode === 'review'? alarmRuleTableConfig: alarmRuleTableConfigOp" v-model="alarmRulePage[expand.row.indicator]">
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
    <hite-dialog title="高级设置" :visible.sync="dialogSetIndicatorVisible" width="560px" height="336px" destroy-on-close>
      <div class="dialog-wrapper">
        <hite-form :model="tempData" :rules="indicatorRules" label-position="left" label-width="80px" ref="indicatorForm" class="passwd-content-form dialog-form">
            <hite-row>
              <hite-form-item label="采样频率" prop="interval">
                <hite-select v-model="tempData.interval" enum="monitor_sampling_interval" :ignore="[0]"></hite-select>
              </hite-form-item>
            </hite-row>
            <hite-row>
              <hite-form-item label="重试次数" prop="retries">
                <el-input-number v-model="tempData.retries" :min="0" controls-position="right"></el-input-number>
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
    <hite-dialog title="设置" :visible.sync="dialogSetAlarmRuleVisible" width="560px" height="336px" destroy-on-close>
      <div class="dialog-wrapper">
        <hite-form :model="tempAlarmRuleData" :rules="alarmRuleRules" label-position="left" label-width="80px" ref="alarmRuleForm" class="passwd-content-form dialog-form">
            <hite-row>
              <hite-form-item label="状态频率" prop="catInterval">
                <hite-select v-model="tempAlarmRuleData.catInterval" enum="monitor_detector_interval"></hite-select>
              </hite-form-item>
            </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogSetAlarmRuleVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmSetAlarmRule">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="告警规则" :visible.sync="dialogRulesVisible" width="1275px" height="80%" destroy-on-close>
      <div class="dialog-wrapper" v-if="dialogRulesVisible">
        <div class="dialog-table">
          <hite-main-table ref="selectRulesTable" v-model="selectRulesTableConfig" :page="selectRulesPage" @load="getRulesPage">
            <template v-slot:row="data">
              <hite-enum
                v-if="data.column.name === 'level'"
                :class="getLevelStatusColor(data.row.level)"
                :value="data.row.level"
                enum="monitor_detector_level"
              ></hite-enum>
              <hite-checkbox v-if="data.column.name =='manualRecover'" v-model="data.row.manualRecover" disabled></hite-checkbox>
              <template v-if="data.column.name =='indicator'">
                <a 
                  @click="$router.push({name: 'metricsDetail', params:{selectClass: form.resourceClass, id: data.row.indicator.id}})" 
                  style="color:#18AFFF" v-if="data.row.indicator">
                  {{ data.row.indicator.label}}
                </a>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogRulesVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmRules">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="新增规则" :visible.sync="dialogNewRuleVisible" width="80%" destroy-on-close>
      <div class="dialog-wrapper">
        <div class="container newAlarmRule-container">
          <section class="main-collapse-wrapper">
            <section class="main-content">
              <hite-form
                :model="newAlarmRuleForm"
                :rules="newAlarmRuleRules"
                label-position="right"
                label-width="120px"
                ref="newAlarmRuleForm"
                class="content-form"
                v-if="dialogNewRuleVisible"
              >
                <hite-collapse>
                  <hite-collapse-item title="基本信息" name="1">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="规则名称" prop="label">
                            <hite-input v-model="newAlarmRuleForm.label" placeholder="请输入"></hite-input>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="告警等级" prop="level">
                            <el-radio-group v-model="newAlarmRuleForm.level" class="level-radios">
                              <el-radio :label="5"><span class="urgency">紧急</span></el-radio>
                              <el-radio :label="4"><span class="senior">高级</span></el-radio>
                              <el-radio :label="3"><span class="lurgency">普通</span></el-radio>
                              <el-radio :label="2"><span class="general">警告</span></el-radio>
                              <el-radio :label="1"><span class="hint">提示</span></el-radio>
                            </el-radio-group>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警类型" prop="type">
                            <hite-select v-model="newAlarmRuleForm.type" enum="monitor_detector_type" placeholder="请选择" disabled></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="标记">
                            <hite-select v-model="newAlarmRuleForm.flag" enum="system_flag" disabled></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="延迟次数" prop="alarmDelay">
                            <el-input-number v-model="newAlarmRuleForm.alarmDelay" :min="0" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="恢复次数" prop="recoverDelay">
                            <el-input-number v-model="newAlarmRuleForm.recoverDelay" :min="0" controls-position="right"></el-input-number>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <!-- <hite-col :span="12">
                          <hite-form-item label="状态频率" prop="catInterval">
                            <hite-select v-model="newAlarmRuleForm.catInterval" enum="monitor_detector_interval"></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row> -->
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="人工恢复" prop="manualRecover">
                            <hite-checkbox v-model="newAlarmRuleForm.manualRecover"></hite-checkbox>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col>
                          <hite-form-item label="描述" prop="description">
                            <hite-input v-model="newAlarmRuleForm.description" type="textarea" placeholder="请输入"></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="告警信息" name="2">
                    <main class="content">
                      <hite-form-item label="属性条件" prop="expressions" v-if="newAlarmRuleForm.indicator !=null && newAlarmRuleForm.indicator != ''">
                        <hite-filter-panel v-model="newAlarmRuleForm.expressions" :columns="newAlarmRuleColumns" :headerTitles="['参数', '指标项名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                      </hite-form-item>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="恢复信息" name="3">
                    <main class="content">
                      <hite-form-item label="恢复信息">
                        <hite-radio-group v-model="newAlarmRuleForm.customRecover">
                          <el-radio :label="false">不满足告警条件</el-radio>
                          <el-radio :label="true">自定义</el-radio>
                        </hite-radio-group>
                      </hite-form-item>
                      <hite-form-item label="属性条件" prop="recoverExpressions" v-if="newAlarmRuleForm.customRecover && newAlarmRuleForm.indicator !=null && newAlarmRuleForm.indicator != ''">
                        <hite-filter-panel v-model="newAlarmRuleForm.recoverExpressions" :columns="newAlarmRuleColumns" :headerTitles="['参数', '指标项名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                      </hite-form-item>
                    </main>
                  </hite-collapse-item>
                </hite-collapse>
              </hite-form>
            </section>
          </section>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogNewRuleVisible = false">取消</hite-button>
        <hite-button type="primary" @click="saveConfirmRules">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog 
      title="复制模板"
      :visible.sync="copyVisible" 
      width="560px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="closeCopyDialog"
      destroy-on-close>
      <div class="dialog-wrapper">
        <hite-form :model="copyForm" :rules="copyRules" label-position="left" label-width="80px" ref="copyForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="监控模板" prop="label">
              <hite-input v-model="copyForm.label" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeCopyDialog">取消</hite-button>
        <hite-button type="primary" @click="confirmCopy">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="meta_class_resource" @beep="getResourceTreeData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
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
  .right-side {
    overflow: visible !important;
  }
  .rightsideCollapseBody {
    position: relative;
    .simple-filter-panel {
      width: 100%;
      display: flex;
    }
  }
  .main-mask {
    position: absolute;
    left: 0px;
    top: -16px;
    z-index: 999;
    width: calc(100% + 6px);
    height: calc(100% + 16px);
    background-color: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    p {
      font-size: 20px;
      color: #909399;
    }
  }
  .right-flexible-wrapper {
  }
  .to-add-btn {
    z-index: 999;
  }
}
.newAlarmRule-container {

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .level-radios {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    ::v-deep {
      .el-radio {
        margin-right: 0;
      }
    }
  }

  .urgency, .senior, .lurgency, .general, .hint {
    display: inline-block;
    padding: 0 16px;
    height: 24px;
    line-height: 24px;
    border-radius: 4px 4px 4px 4px;
    font-size: 14px;
    font-weight: 400;
  }
  .urgency {
    background: #F84040;
    color: #FFFFFF;
  }
  .senior {
    background: #AC2DE9;
    color: #FFFFFF;
  }
  .lurgency {
    background: #F88240;
    color: #FFFFFF;
  }
  .general {
    background: #F2EB40;
    color: #90793D;
  }
  .hint {
    background: #44B2FF;
    color: #FFFFFF;
  }
}

</style>
<style lang="scss">
.online-cascader {
  .el-cascader-panel {
    .el-cascader-menu {
      .el-cascader-menu__list {
        .el-cascader-node {
          padding-left: 20px;
          padding-right: 20px;
          .el-cascader-node__prefix {
            left: 3px;
          }
          .el-cascader-node__label {
            // padding: 0 10px;
          }
        }
      }
    }
  }
}
</style>