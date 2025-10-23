<template>
  <div class="container moTemplate-container">
    <left-right-template :leftWidth="230" height="100%">
      <div class="leftsideBody" slot="leftside">
        <resource-count-tree
          :nodeClick="moNodeClick"
          ref="resourceTree"
          @getFirstAbstractionNode="getFirstAbstractionNode"
          :ignore="['Subnet', 'macDevice', 'hubDevice']"
        />
      </div>
      <div class="rightsideCollapseBody" slot="rightside" v-loading="loading">
        <div class="main-mask" v-if="isShowNoTemp">
          <p>没有模板</p>
        </div>
        <div class="right-top">
          <!-- <div class="select-template" v-show="mode === 'review'"> -->
          <el-select v-model="form.id" v-show="mode === 'review'" placeholder="请选择" style="width:360px" class="hite-select" popper-class="hite-select-popper" @change="templateChange">
            <div v-if="ifSelectDefaultTemplate" class="iconfont-star-container" slot="prefix">
              <i class="iconfont iconfont-star">&#xe699;</i>
            </div>
            <el-option v-for="item in templateOptions" :key="item.value" :value="item.value" :label="item.label">
              <span><i v-show="item.isDefault" class="iconfont iconfont-star">&#xe699;</i> {{ item.label }}</span>
            </el-option>
          </el-select>
          <!-- </div> -->
          <div class="btns-wrapper" style="margin-bottom: 0px;">
            <hite-button key="button1" v-show="mode == 'add' || mode == 'edit'" @click="goBack">返回</hite-button>
            <hite-button key="button2" v-show="(mode == 'add' || mode == 'edit')"
              @click="saveMoTemplate" :disabled="mode == 'edit' && !unsave">保存</hite-button>
            <hite-button key="button3" class="to-add-btn" v-show="mode == 'review' || mode == 'edit'"
              @click="toAdd" permission="monitor:moTemplate:add">新增</hite-button>
            <hite-button key="button4" v-show="mode == 'review' && form.id != null"
              @click="toCopy" permission="monitor:moTemplate:add">复制</hite-button>
            <hite-button key="button5" v-show="mode == 'review' && form.id != null"
              @click="toEdit" permission="monitor:moTemplate:edit">编辑</hite-button>
            <!-- <hite-button key="button6" v-show="mode == 'review' && form.id != null && !form.isDefault"
              @click="setToDefault">设为缺省</hite-button> -->
            <hite-button key="button7" v-show="mode !== 'edit' && form.id != null && !form.isDefault && form.flag === '1'"
              @click="delMoTemplate" permission="monitor:moTemplate:del">删除</hite-button>
            <hite-button
              v-if="form.id != null"
              v-permission="['monitor:moTemplate:edit']"
              @click="openSetting"
            >关联资源</hite-button>
          </div>
        </div>
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form"
            class="content-form">
            <hite-collapse>
              <hite-collapse-item title="基本信息" name="1">
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="监控模板" prop="label">
                        <hite-input v-model="form.label" :placeholder="mode != 'review' ? '请输入' : ''"
                          :readonly="mode == 'review'" maxlength="30"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-show="mode == 'review'" :span="12">
                      <hite-form-item label="关联资源数" prop="resourceCount" key="resourceCount">
                        <resource-picker
                          v-permission="['monitor:moTemplate:edit']"
                          ref="resourcePicker"
                          :maxlength="50"
                          :readonly="mode == 'review'"
                          placeholder=""
                          :template="form"
                          :templates="templateOptions"
                          :resourceClass="form.resourceClass"
                          @openSetting="openSetting"
                        />
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="资源类型" prop="resourceClass">
                        <resource-meta v-model="form.resourceClass" :root="root" disabled></resource-meta>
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
                      <hite-form-item label="离线规则" prop="offlineRuleId">
                        <hite-select v-model="form.offlineRuleId" :options="offlineRuleOptions" v-if="mode == 'add'" first key="1"></hite-select>
                        <hite-select v-model="form.offlineRuleId" :options="offlineRuleOptions" v-else :disabled="mode == 'review'" key="2"></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="缺省" prop="isDefault">
                        <hite-checkbox v-model="form.isDefault" :disabled="mode == 'review' || oriIsDefault"></hite-checkbox>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-form-item label="描述">
                      <hite-input type="textarea" :rows="2" :placeholder="mode != 'review' ? '请输入' : ''"
                        v-model="form.description" :readonly="mode == 'review'">
                      </hite-input>
                    </hite-form-item>
                  </hite-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item title="指标信息" name="2">
                <main class="content">
                  <hite-form-item label="指标" prop="indicators">
                    <hite-static-table ref="indicatorTable" v-if="showIndicatorTable"
                      :config="mode == 'review' ? indicatorTableConfig : indicatorTableConfigOp" v-model="indicatorPage"
                      :disabled="mode === 'review'" @onManualSelectAllChange="indicatorTableSelectionChange" @onManualSelectChange="indicatorTableSelectionChange">
                      <template v-slot:row="scope">
                        <a v-if="scope.column.name == 'label'"
                          @click="$toPage({ name: 'metricsDetail', params: { selectClass: form.resourceClass, id: scope.row.indicatorId } })"
                          style="color:#18AFFF">{{ scope.row.label }}</a>
                        <template v-if="scope.column.name == 'persistence'">
                          {{ scope.row.persistence ? "是" : "否" }}
                        </template>
                      </template>
                      <template v-slot:expand="expand">
                        <div>
                          <div class="a-wrapper" v-if="mode !== 'review'">
                            <a class="a-btn" @click="selectRules(expand.row.indicator)" style="margin-left: 12px; color: #39adff">
                              <span style="margin-left: 4px">选择</span></a>
                            <a class="a-btn" @click="newRules(expand.row.indicatorId, expand.row)"
                              style="margin-left: 12px; color: #39adff">
                              <span style="margin-left: 4px">新增</span></a>
                          </div>
                          <hite-static-table ref="alarmRuleTable"
                            :config="mode === 'review' ? alarmRuleTableConfig : alarmRuleTableConfigOp"
                            v-model="alarmRulePage[expand.row.indicator]" no-hover>
                            <template v-slot:row="data">
                              <alarm-label v-if="data.column.name === 'level'" :value="data.row.level" />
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
    <hite-dialog title="高级设置" :visible.sync="dialogSetIndicatorVisible" width="560px" height="336px" @close="dialogSetIndicatorVisible = false">
      <div class="dialog-wrapper">
        <hite-form :model="tempData" :rules="indicatorRules" label-position="left" label-width="80px" ref="indicatorForm"
          class="passwd-content-form dialog-form">
          <hite-row>
            <hite-form-item label="采集频率" prop="interval">
              <hite-select v-model="tempData.interval" enum="monitor_sampling_interval" :ignore="[0]"></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="重试次数" prop="retries">
              <el-input-number v-model="tempData.retries" :min="0" :max="10" controls-position="right"></el-input-number>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="重试频率" prop="retryInterval">
              <hite-select v-model="tempData.retryInterval" :options="retryIntervalOptions"></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="历史记录" prop="persistence">
              <hite-checkbox v-model="tempData.persistence"></hite-checkbox>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogSetIndicatorVisible = false">取消</hite-button>
        <hite-button @click="confirmSetIndicator">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="设置" :visible.sync="dialogSetAlarmRuleVisible" width="560px" height="336px" @close="dialogSetAlarmRuleVisible = false">
      <div class="dialog-wrapper">
        <hite-form :model="tempAlarmRuleData" :rules="alarmRuleRules" label-position="left" label-width="80px"
          ref="alarmRuleForm" class="passwd-content-form dialog-form">
          <hite-row>
            <hite-form-item label="复检频率" prop="catInterval">
              <hite-select v-model="tempAlarmRuleData.catInterval" :options="catIntervalOptions"></hite-select>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogSetAlarmRuleVisible = false">取消</hite-button>
        <hite-button @click="confirmSetAlarmRule">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="告警规则" :visible.sync="dialogRulesVisible" width="1275px" height="80%" @close="dialogRulesVisible = false">
      <div class="dialog-wrapper rule-select" v-if="dialogRulesVisible">
        <div class="dialog-table">
          <hite-main-table ref="selectRulesTable" v-model="selectRulesTableConfig" :page="selectRulesPage"
            @load="getRulesPage">
            <template v-slot:row="data">
              <alarm-label v-if="data.column.name === 'level'" :value="data.row.level" />
              <span
                v-if="data.column.name === 'enable'"
                :class="getTramAlarmStatusColor(data.row.enable)"
              >
                {{ data.row.enable? '启用': '停用' }}
              </span>
              <hite-checkbox v-if="data.column.name == 'manualRecover'" v-model="data.row.manualRecover"
                disabled></hite-checkbox>
              <template v-if="data.column.name == 'indicator'">
                <span v-if="data.row.indicator">{{ data.row.indicator.label }}</span>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogRulesVisible = false">取消</hite-button>
        <hite-button @click="confirmRules">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="性能告警规则" :visible.sync="dialogNewRuleVisible" width="80%" top="8vh" @close="dialogNewRuleVisible = false">
      <div class="dialog-wrapper" style="height: 700px; overflow: auto;">
        <div class="container newAlarmRule-container">
          <section class="main-collapse-wrapper">
            <section class="main-content">
              <hite-form :model="newAlarmRuleForm" :rules="newAlarmRuleRules" label-position="right" label-width="120px"
                ref="newAlarmRuleForm" class="content-form" v-if="dialogNewRuleVisible">
                <hite-collapse>
                  <hite-collapse-item title="基本信息" name="1">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警规则" prop="label">
                            <hite-input v-model="newAlarmRuleForm.label" placeholder="请输入" maxlength="50"></hite-input>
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
                          <hite-form-item label="告警等级" prop="level">
                            <alarm-input  v-model="newAlarmRuleForm.level" />
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="告警类型" prop="type">
                            <hite-select v-model="newAlarmRuleForm.type" enum="monitor_detector_type" placeholder="请选择"
                              disabled></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警延迟">
                            <hite-select v-model="newAlarmRuleForm.alarmDelay" :options="delayOptions"></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="恢复延迟">
                            <hite-select v-model="newAlarmRuleForm.recoverDelay" :options="delayOptions"></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <!-- <hite-col :span="12">
                          <hite-form-item label="人工恢复" prop="manualRecover">
                            <hite-checkbox v-model="newAlarmRuleForm.manualRecover"></hite-checkbox>
                          </hite-form-item>
                        </hite-col> -->
                        <hite-col :span="12">
                          <hite-form-item label="规则状态">
                            <hite-switch v-model="newAlarmRuleForm.enable"
                              active-text="启用"
                              inactive-text="停用">
                            </hite-switch>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="告警名称">
                            <hite-input v-model="newAlarmRuleForm.messageFormat" />
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col>
                          <hite-form-item label="描述" prop="description">
                            <hite-input v-model="newAlarmRuleForm.description" type="textarea"
                              placeholder="请输入"></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="24">
                          <hite-form-item label="">
                            <hite-tip>通配符：${告警规则}、${告警等级}、${告警类型}、${当前值}、${告警时间}、${IP}、${资源名称}</hite-tip>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="告警信息" name="2">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="指标名称">
                            <hite-input :value="newAlarmRuleForm.indicator ? newAlarmRuleForm.indicator.label : ''" readonly></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row v-if="newAlarmRuleForm.indicator !=null && newAlarmRuleForm.indicator != ''">
                        <hite-form-item label="参数设置" prop="expressions">
                          <hite-filter-panel
                            v-model="newAlarmRuleForm.expressions"
                            :columns="newAlarmRuleColumns"
                            :indicatorType="indicatorType"
                            :headerTitles="[
                              '参数',
                              '指标项名称',
                              '比较符',
                              '阈值',
                              '关联条件',
                            ]"
                            :headerTitlesMap="{ unit: '单位' }"
                            :resourceClass="form.resourceClass"
                            use-params-select
                          ></hite-filter-panel>
                        </hite-form-item>
                      </hite-row>
                      <hite-row v-if="newAlarmRuleForm.indicator !=null && newAlarmRuleForm.indicator != ''">
                        <hite-col :span="12">
                          <hite-form-item label="参考指标" prop="snapshotIndicator">
                            <hite-reference :items="newAlarmRuleForm.snapshotIndicator" paramKey="id" paramLabel="label" @closeItem="closeSnapshotIndicator" placeholder="请选择">
                              <div class="append-icon" @click="dialogSnapshotIndicatorVisible=true">
                                <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                              </div>
                            </hite-reference>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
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
                      <hite-form-item label="参数设置" prop="recoverExpressions"
                        v-if="newAlarmRuleForm.customRecover && newAlarmRuleForm.indicator != null && newAlarmRuleForm.indicator != ''">
                        <hite-filter-panel
                          v-model="newAlarmRuleForm.recoverExpressions"
                          :columns="newAlarmRuleColumns"
                          :indicatorType="indicatorType"
                          :headerTitles="['参数', '指标项名称', '比较符', '阈值', '关联条件']"
                          :headerTitlesMap="{ unit: '单位' }"
                          :resourceClass="form.resourceClass"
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
                            <hite-reference :items="newAlarmRuleForm.faPkg" paramKey="id" paramLabel="label" @closeItem="closeFaPkg" placeholder="请选择">
                              <div class="append-icon" @click="openFaPkgDialog">
                                <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                              </div>
                            </hite-reference>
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
                              v-model="newAlarmRuleForm.noticeMethodId"
                              :options="noticeMethodOptions"
                              placeholder="请选择"
                              clearable
                              filterable
                              default-first-option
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
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogNewRuleVisible = false">取消</hite-button>
        <hite-button @click="saveConfirmRules">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="故障分析器" :visible.sync="dialogFaPkgVisible" width="1275px" height="80%" @close="dialogFaPkgVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="faPkgTable" v-model="faPkgTableConfig" :page="faPkgPage" @load="getFaPkgList" />
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogFaPkgVisible = false">取消</hite-button>
        <hite-button @click="confirmFaPkg">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="复制模板" :visible.sync="copyVisible" width="560px" @close="closeCopyDialog">
      <div class="dialog-wrapper">
        <hite-form :model="copyForm" :rules="copyRules" label-position="left" label-width="80px" ref="copyForm"
          class="dialog-form">
          <hite-row>
            <hite-form-item label="监控模板" prop="label">
              <hite-input v-model="copyForm.label" placeholder="请输入" maxlength="30"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeCopyDialog">取消</hite-button>
        <hite-button :loading="copyLoading" @click="confirmCopy">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="参考指标" :visible.sync="dialogSnapshotIndicatorVisible" width="1275px" height="80%" @close="dialogSnapshotIndicatorVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="snapshotIndicatorTable" v-model="snapshotIndicatorTableConfig" :page="snapshotIndicatorPage" @load="getIndicatorList">
            <template v-slot:row="scope">
              <a @click="$toPage({name: 'metricsDetail', params:{selectClass: scope.row.resourceClass, id: scope.row.id}})" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogSnapshotIndicatorVisible = false">取消</hite-button>
        <hite-button @click="confirmSnapshotIndicator">确定</hite-button>
      </div>
    </hite-dialog>
    <resource-dialog
      v-if="resourceDialogCfg.visible"
      :template="form"
      :templates="templateOptions"
      :resourceClass="form.resourceClass"
      @close="closeSetting"
    ></resource-dialog>
    <hite-beeper type="websocket" topics="meta_class_resource" @beep="getResourceTreeData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.moTemplate-container {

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
    margin-bottom: 6px;

    .select-template {
      display: flex;
      justify-content: flex-start;
      padding-right: 18px;
      padding-left: 18px;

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
    .static-table-container {
      .static-table-wrapper {
        .el-table__expanded-cell[class*=cell] {
          padding: 8px 8px 8px 97px;
        }
      }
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
    .common-level-radios {
      justify-content: flex-start;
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

    .a-wrapper {
      .a-btn {
        font-size: 14px;
      }
    }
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
  ::v-deep {
    .main-collapse-wrapper .main-content .content {
      padding: 15px 68px 0px 40px;
    }
  }
}

.iconfont-star-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  left: 7px;
}
::v-deep {
  .iconfont-star {
    color: #39ADFF !important;
    font-size: 16px;
  }
}
</style>
<style lang="scss">

.rule-select {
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
}</style>
