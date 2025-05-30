<template>
  <section class="main-content">
    <hite-form
      :model="form"
      :rules="rules"
      label-position="right"
      label-width="120px"
      ref="form"
      class="content-form"
    >
      <hite-collapse>
        <hite-collapse-item title="基本信息" name="1">
          <main class="content">
            <!-- first row -->
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="告警名称" prop="alarmLabel">
                  <hite-input
                    v-model="form.alarmLabel"
                    :readonly="true"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="告警等级" prop="alarmLevel">
                  <alarm-label :value="form.alarmLevel"></alarm-label>
                </hite-form-item>
              </hite-col>
            </hite-row>

            <!-- second row -->
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="资源名称" prop="resourceId">
                  <hite-input v-model="form.resourceLabel" :readonly="true" :class="{'router-input': form.resourceLabel}" @click.native="toPerformanceDetail" v-if="!__isMeta(form.resourceClass, 'database') && !__isMeta(form.resourceClass, 'middleware') && !__isMeta(form.resourceClass, 'device')"></hite-input>
                  <hite-input v-model="form.resourceLabel" :readonly="true" v-else></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="告警类型" prop="alarmType">
                  <hite-select
                    v-model="form.alarmType"
                    enum="monitor_detector_type"
                    disabled
                  ></hite-select>
                </hite-form-item>
              </hite-col>
            </hite-row>

            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="告警时间" prop="alarmTime">
                  <hite-input
                    :value="formatterTime(form.alarmTime)"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="持续时长" prop="duration">
                  <hite-input
                    :value="form.duration"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <hite-row v-if="form.alarmStatus == 'RECOVER'">
              <hite-col :span="12">
                <hite-form-item label="恢复时间" prop="recoverTime">
                  <hite-input
                    :value="formatterTime(form.recoverTime)"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="恢复原因" prop="recoverReason">
                  <hite-select
                    v-model="form.recoverReason"
                    enum="alarm_recover_reason"
                    disabled
                  ></hite-select>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-collapse-item>
        <hite-collapse-item title="告警值" name="2">
          <main class="content">
            <hite-form-item class="form-item-alarm-value" :label="form.indicatorLabel">
              <template v-if="form.detectorExpression.isOffAlarm">
                <hite-static-table
                  ref="indicatorItemTable"
                  :value="indicatorItemPage"
                  :config="indicatorItemTableConfig"
                  key="1"
                >
                  <template v-slot:row="data">
                    <template v-if="data.column.name == 'value'">
                      <hite-enum v-model="data.row.value" :enum="data.row.dict" v-if="data.row.dataType == 'enum'"/>
                      <span v-else>
                        {{ data.row.value + data.row.unit }}
                      </span>
                    </template>
                  </template>
                </hite-static-table>
              </template>
              <template v-else>
                <el-tabs v-model="alarmValuesTabName" class="el-tabs-alarm-values" type="card">
                  <el-tab-pane label="告警指标项" name="indicatorItemPage" lazy>
                    <hite-static-table
                      v-if="alarmValuesTabName === 'indicatorItemPage'"
                      ref="indicatorItemTable"
                      :value="indicatorItemPage"
                      :config="indicatorItemTableConfig"
                      key="indicatorItemPage"
                    >
                      <template v-slot:row="data">
                        <template v-if="data.column.name == 'value'">
                          <hite-enum v-model="data.row.value" :enum="data.row.dict" v-if="data.row.dataType == 'enum'"/>
                          <el-tooltip
                            v-else
                            effect="dark"
                            :content="data.row.value + data.row.unit"
                            placement="top-start"
                          >
                            <span>{{ formatValue({ row: data.row }) }}</span>
                          </el-tooltip>
                        </template>
                      </template>
                    </hite-static-table>
                  </el-tab-pane>
                  <el-tab-pane label="所有指标项" name="allIndicatorItems" lazy>
                    <hite-static-table
                      v-if="alarmValuesTabName === 'allIndicatorItems'"
                      ref="indicatorItemTable"
                      :value="allIndicatorItems"
                      :config="indicatorItemTableConfig"
                      key="allIndicatorItems"
                    >
                      <template v-slot:row="data">
                        <template v-if="data.column.name == 'value'">
                          <hite-enum v-model="data.row.value" :enum="data.row.dict" v-if="data.row.dataType == 'enum'"/>
                          <el-tooltip
                            v-else
                            effect="dark"
                            :content="data.row.value + data.row.unit"
                            placement="top-start"
                          >
                            <span>{{ formatValue({ row: data.row }) }}</span>
                          </el-tooltip>
                        </template>
                      </template>
                    </hite-static-table>
                  </el-tab-pane>
                </el-tabs>
              </template>
            </hite-form-item>
          </main>
        </hite-collapse-item>

        <hite-collapse-item
          title="告警规则"
          name="3"
        >
          <main class="content">
            <hite-row>
              <template v-if="form.detectorExpression.isOffAlarm">
                <hite-col :span="12">
                  <hite-form-item label="告警规则" prop="detectorLabel">
                    <hite-input :value="form.detectorLabel" readonly></hite-input>
                  </hite-form-item>
                </hite-col>
              </template>
              <template v-else>
                <hite-col :span="12">
                  <hite-form-item label="告警规则" prop="detectorLabel" class="setting-form-item">
                    <!-- <hite-link :border="true" @click="toAlarmRuleDetail">{{ form.detectorLabel }}</hite-link> -->
                    <hite-link :border="true" @click="popAlarmRuleDetail" style="flex: 1;">{{
                      form.detectorLabel
                    }}</hite-link>
                    <svg-icon title="修改告警规则" icon-class="setting" style="width: 16px; height: 16px; margin-left: 8px; cursor: pointer;" @click="updateAlarmRuleDialog"  v-if="form.alarmStatus == 'ALARM'"/>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12">
                  <hite-form-item label="指标名称" prop="indicatorLabel">
                    <hite-input v-if="$$dialogOpen" :value="form.indicatorLabel" disabled/>
                    <indicator-label
                      v-else
                      :label="form.indicatorLabel"
                      :params="{
                        selectClass: form.resourceClass,
                        id: form.indicatorId,
                      }"
                    ></indicator-label>
                  </hite-form-item>
                </hite-col>
              </template>
            </hite-row>
            <hite-row>
              <template v-if="form.detectorExpression.isOffAlarm">
                <hite-form-item label="参数设置">
                  <hite-filter-panel
                    v-model="form.detectorExpression"
                    :level-limit="2"
                    column-type="indicator"
                    :meta="form.resourceClass"
                    :headerTitles="[
                      '参数',
                      '指标项名称',
                      '比较符',
                      '阈值',
                      '关联条件',
                    ]"
                    :columns="columns"
                    readonly
                  ></hite-filter-panel>
                </hite-form-item>
              </template>
              <template v-else>
                <hite-form-item label="参数设置">
                  <hite-filter-panel
                    v-model="form.detectorExpression.expressions"
                    :columns="columns"
                    :headerTitles="[
                      '参数',
                      '指标项名称',
                      '比较符',
                      '阈值',
                      '关联条件',
                    ]"
                    :headerTitlesMap="{ thresholdSource: '阈值来源', unit: '单位' }"
                    :resourceClass="form.resourceClass"
                    use-params-select
                    readonly
                  ></hite-filter-panel>
                </hite-form-item>
              </template>
            </hite-row>
          </main>
        </hite-collapse-item>
        <hite-collapse-item
          v-if="!hideMap.fishboneData"
          title="所有告警"
          name="4"
          class="fishbone-collapse-item"
        >
          <fishbone-chart :fishboneData="fishboneData" :showMore="showMore" :showEllipsis="showEllipsis"/>
        </hite-collapse-item>
        <hite-collapse-item v-if="!hideMap.confirmDataList" title="留言信息" name="5">
          <main
            class="msg-container"
            v-if="form.confirmDataList && form.confirmDataList.length > 0"
          >
            <template v-for="(item, index) in form.confirmDataList">
              <div
                class="left-msg-container side-msg-container"
                v-if="index % 2 === 0"
                :key="item.id"
              >
                <div class="msg-head">
                  <hite-tooltip
                    effect="dark"
                    :content="item.account"
                    placement="top"
                  >
                    <span class="confirm-name"
                      >留言人：{{ item.account }}</span
                    >
                  </hite-tooltip>
                  <span class="confirm-time"
                    >留言时间：{{ formatterTime(item.time) }}</span
                  >
                  <hite-tooltip
                    effect="dark"
                    :content="item.fileName"
                    placement="top"
                  >
                    <span
                      class="confirm-file"
                      v-if="item.fileCode != null && item.fileCode != ''"
                    >
                      <span class="confirm-file-title">附件：</span>
                      <a
                        style="color: #39adff; line-height: 32px"
                        @click="downFile(item.fileCode)"
                      >
                        <i class="el-icon-document"></i
                        ><span>{{ item.fileName }}</span>
                      </a>
                    </span>
                  </hite-tooltip>
                </div>
                <div class="msg-body">
                  <div class="confirm-avatar">
                    <hite-img
                      :code="__getAvatar(item.account)"
                      v-if="__getAvatar(item.account) != ''"
                      style="height: 100%; width: 100%"
                    />
                    <img
                      referrerpolicy="no-referrer"
                      src="@/icons/img/avatar.png"
                      v-else
                      style="width: 100%; height: 100%; border-radius: 50%"
                    />
                  </div>
                  <div class="confirm-msg">
                    {{ item.confirmInfo }}
                  </div>
                </div>
              </div>
              <div
                class="right-msg-container side-msg-container"
                v-else
                :key="item.id"
              >
                <div class="msg-head">
                  <hite-tooltip
                    effect="dark"
                    :content="item.fileName"
                    placement="top"
                  >
                    <span
                      class="confirm-file"
                      v-if="item.fileCode != null && item.fileCode != ''"
                    >
                      <span class="confirm-file-title">附件：</span>
                      <a
                        style="color: #39adff; line-height: 32px"
                        @click="downFile(item.fileCode)"
                      >
                        <i class="el-icon-document"></i
                        ><span>{{ item.fileName }}</span>
                      </a>
                    </span>
                  </hite-tooltip>
                  <hite-tooltip
                    effect="dark"
                    :content="item.account"
                    placement="top"
                  >
                    <span class="confirm-name"
                      >留言人：{{ item.account }}</span
                    >
                  </hite-tooltip>
                  <span class="confirm-time"
                    >留言时间：{{ formatterTime(item.time) }}</span
                  >
                </div>
                <div class="msg-body">
                  <div class="confirm-msg">
                    {{ item.confirmInfo }}
                  </div>
                  <div class="confirm-avatar">
                    <hite-img
                      :code="__getAvatar(item.account)"
                      v-if="__getAvatar(item.account) != ''"
                      style="height: 100%; width: 100%"
                    />
                    <img
                      referrerpolicy="no-referrer"
                      src="@/icons/img/avatar.png"
                      v-else
                      style="width: 100%; height: 100%; border-radius: 50%"
                    />
                  </div>
                </div>
              </div>
            </template>
          </main>
          <div class="no-data" v-else>
            <p class="no-data-text">暂无数据</p>
          </div>
        </hite-collapse-item>
      </hite-collapse>
    </hite-form>
    <hite-dialog
      title="历史数据"
      :visible.sync="showRecoverChartVisible"
      width="900px"
      @close="showRecoverChartVisible = false"
    >
      <div class="dialog-wrapper">
        <history-chart v-if="showRecoverChartVisible" :data="newMetricsForm" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showRecoverChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="实时数据"
      :visible.sync="showAlarmChartVisible"
      width="900px"
      @close="showAlarmChartVisible = false"
    >
      <div class="dialog-wrapper">
        <real-time-chart v-if="showAlarmChartVisible" :data="newMetricsForm" @close="showAlarmChartVisible = false" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showAlarmChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      class="common-dialog"
      title="告警规则详情"
      :visible.sync="alarmRuleDetailVisible"
      width="80%"
      @close="alarmRuleDetailVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="container alarmRuleDetail-container">
          <section class="main-collapse-wrapper">
            <section class="main-content">
              <hite-form
                :model="form"
                :rules="rules"
                label-position="right"
                label-width="120px"
                ref="form"
                class="content-form"
              >
                <hite-collapse>
                  <hite-collapse-item title="基本信息" name="1">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警规则" prop="label">
                            <hite-input
                              v-model="form.detectorExpression.label"
                              readonly="readonly"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="标记">
                            <hite-select
                              v-model="form.detectorExpression.flag"
                              enum="system_flag"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警等级" prop="level">
                            <alarm-input  v-model="form.detectorExpression.level" disabled />
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="告警类型" prop="type">
                            <hite-select
                              v-model="form.detectorExpression.type"
                              enum="monitor_detector_type"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警延迟">
                            <!-- <el-input-number v-model="form.alarmDelay" controls-position="right" disabled></el-input-number> -->
                            <hite-select
                              v-model="form.detectorExpression.alarmDelay"
                              :options="delayOptions"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="恢复延迟" prop="recoverDelay">
                            <!-- <el-input-number v-model="form.recoverDelay" controls-position="right" disabled></el-input-number> -->
                            <hite-select
                              v-model="form.detectorExpression.recoverDelay"
                              :options="delayOptions"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="监控规则" prop="templates">
                            <hite-select
                              v-model="form.detectorExpression.templates"
                              :options="templateOptions"
                              multiple
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <!-- <hite-col :span="12">
                          <hite-form-item label="人工恢复" prop="manualRecover">
                            <hite-checkbox
                              v-model="form.detectorExpression.manualRecover"
                              disabled
                            ></hite-checkbox>
                          </hite-form-item>
                        </hite-col> -->
                        <hite-col :span="12">
                          <hite-form-item label="规则状态">
                            <hite-switch v-model="form.detectorExpression.enable"
                              active-text="启用"
                              inactive-text="停用"
                              disabled
                              >
                            </hite-switch>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col>
                          <hite-form-item label="描述" prop="description">
                            <hite-input
                              v-model="form.detectorExpression.description"
                              type="textarea"
                              readonly="readonly"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="告警信息" name="2">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="指标名称" prop="indicator">
                            <hite-input
                              :value="
                                form.detectorExpression.indicator
                                  ? form.detectorExpression.indicator.label
                                  : ''
                              "
                              readonly="readonly"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row v-if="form.detectorExpression.indicator !=null && form.detectorExpression.indicator != ''">
                        <hite-form-item
                          label="参数设置"
                          prop="expressions"
                        >
                          <hite-filter-panel
                            v-model="form.detectorExpression.expressions"
                            :columns="columns"
                            :headerTitles="[
                              '参数',
                              '指标项名称',
                              '比较符',
                              '阈值',
                              '关联条件',
                            ]"
                            :headerTitlesMap="{ thresholdSource: '阈值来源', unit: '单位' }"
                            :resourceClass="form.resourceClass"
                            use-params-select
                            readonly
                          ></hite-filter-panel>
                        </hite-form-item>
                      </hite-row>
                      <hite-row v-if="form.detectorExpression.indicator !=null && form.detectorExpression.indicator != '' && form.detectorExpression.resourceClass != 'Link' && form.detectorExpression.resourceClass != 'PhysicalLink'">
                        <hite-col :span="12">
                          <hite-form-item label="参考指标" prop="snapshotIndicator">
                            <hite-input :value="form.detectorExpression.snapshotIndicator?form.detectorExpression.snapshotIndicator.label: ''" readonly="readonly"></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="恢复信息" name="3">
                    <main class="content">
                      <hite-form-item label="恢复信息">
                        <hite-radio-group
                          v-model="form.detectorExpression.customRecover"
                          disabled
                        >
                          <el-radio :label="false">不满足告警条件</el-radio>
                          <el-radio :label="true">自定义</el-radio>
                        </hite-radio-group>
                      </hite-form-item>
                      <hite-form-item
                        label="参数设置"
                        prop="recoverExpressions"
                        v-if="
                          form.detectorExpression.customRecover &&
                          form.detectorExpression.indicator != null &&
                          form.detectorExpression.indicator != ''
                        "
                      >
                        <hite-filter-panel
                          v-model="form.detectorExpression.recoverExpressions"
                          :columns="columns"
                          :headerTitles="[
                            '参数',
                            '指标项名称',
                            '比较符',
                            '阈值',
                            '关联条件',
                          ]"
                          :headerTitlesMap="{ thresholdSource: '阈值来源', unit: '单位' }"
                          :resourceClass="form.resourceClass"
                          use-params-select
                          readonly
                        ></hite-filter-panel>
                      </hite-form-item>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="通知方式" name="4">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="通知方式名称" prop="noticeMethodId" key="noticeMethodId">
                            <hite-select
                              v-model="form.detectorExpression.noticeMethodId"
                              :options="noticeMethodOptions"
                              placeholder="请选择"
                              disabled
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
        <hite-button @click="alarmRuleDetailVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      class="common-dialog"
      title="修改告警规则"
      :visible.sync="updateAlarmRuleVisible"
      width="80%"
      @close="updateAlarmRuleVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="container alarmRuleDetail-container">
          <section class="main-collapse-wrapper">
            <section class="main-content">
              <hite-form
                :model="updateForm"
                :rules="updateRules"
                label-position="right"
                label-width="120px"
                ref="updateForm"
                class="content-form"
              >
                <!-- <main class="content"> -->
                  <hite-row>
                    <hite-form-item label="参数设置" prop="expressions">
                      <hite-filter-panel
                        v-model="updateForm.expressions"
                        :columns="columns"
                        :headerTitles="[
                          '参数',
                          '指标项名称',
                          '比较符',
                          '阈值',
                          '关联条件',
                        ]"
                        :resourceClass="updateForm.resourceClass"
                        use-params-select
                      ></hite-filter-panel>
                    </hite-form-item>
                  </hite-row>
                <!-- </main> -->
              </hite-form>
            </section>
          </section>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="updateAlarmRuleVisible = false">取消</hite-button>
        <hite-button @click="saveAlarmRule" :loading="saveAlarmRuleLoading">确定</hite-button>
      </div>
    </hite-dialog>
  </section>
</template>

<script>
  import fileService from "@/api/file/fileService.js";
  import moTemplateService from "@/api/monitor/moTemplateService.js";
  import metricsService from '@/api/monitor/metricsService.js';
  import utils from '@/utils/utils.js'
  import IndicatorLabel from '@/app/components/indicator/label';
  import AlarmLabel from '@/app/components/alarm/label';
  import RealTimeChart from "@/app/monitor/alarm/chart/realTimeChart.vue";
  import HistoryChart from "@/app/monitor/alarm/chart/historyIndex.vue";
  import FishboneChart from "@/app/monitor/alarm/detail/fishbone-chart.vue";
  import alarmRuleService from '@/api/monitor/alarmRuleService.js';
  import noticeMethodService from "@/api/monitor/noticeMethodService";
  import AlarmInput from '@/app/components/alarm/input';
  import { ensureLineLeftPosition, initFishboneData } from "@/app/monitor/alarm/detail/common.js";
  import { getObject, getArray } from "@/utils/index";
  import { formatUnit } from "./utils/index.js";


  export default {
    components: {
      IndicatorLabel,
      AlarmLabel,
      RealTimeChart,
      HistoryChart,
      FishboneChart,
      AlarmInput
    },
    inject: ['formData'],
    props: {
      hideMap: {
        type: Object,
        default: () => {
          return {};
        },
      },
    },
    data() {
      var validateUpdateDetectorExpression = (rule, value, callback) => {
        this._filterPanelValidator({expressions: value, columnName: '指标项名称', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
      };
      return {
        indicatorItemTableConfig: {
          height: 300,
          selectMode: false,
          columns: [
            // { name: "itemName", label: "指标项标识", width: 80 },
            { name: "itemLabel", label: "指标项名称", width: 100 },
            {
              name: "keyValueLabel", label: "键值", width: 80, hidden: () => {
                return !this.isCollectionType
              }
            },
            { name: "value", label: "采集值", type: 'template', width: 100 }
          ],
          operation: {
            width: 80,
            actions: [
              {
                label: "历史数据", icon: "&#xe633;", act: this.showRecoverChart, hide: true, validate: (row, index) => {
                  return row.dataType != 'string' && row.dataType != 'enum' && !row.isKey && row.dataType != 'timetick' && (row.indicatorName != 'host_info' || (row.indicatorName == 'host_info' && row.itemName != 'uptime')) && (row.indicatorName != 'system' || (row.indicatorName == 'system' && row.itemName != 'upTime')) && !this.resourceDeleted;
                }
              },
              {
                label: "实时数据", icon: "&#xe632;", act: this.showAlarmChart, hide: true, validate: (row, index) => {
                  return row.dataType != 'string' && row.dataType != 'enum' && !row.isKey && row.dataType != 'timetick' && row.indicatorName != 'ip_status' && row.indicatorName != 'dev_status' && this.form.resourceClass != 'Link' && this.form.resourceClass != 'PhysicalLink' && (row.indicatorName != 'host_info' || (row.indicatorName == 'host_info' && row.itemName != 'uptime')) && (row.indicatorName != 'system' || (row.indicatorName == 'system' && row.itemName != 'upTime')) && !this.resourceDeleted;
                }
              }
            ]
          },
          sort: { column: 'value', order: 'desc' },
          pageNum: 1,
          pageSize: 15,
        },
        rules: {},
        newMetricsForm: {
          resourceClass: '',
          resourceId: null,
          indicatorId: null,
          itemName: '',
          alias: '',
          unit: '',
          keyValue: '',
        },
        showRecoverChartVisible: false,
        showAlarmChartVisible: false,
        alarmRuleDetailVisible: false,
        delayOptions: [{ value: 0, label: "0次" }, { value: 1, label: "1次" }, { value: 2, label: "2次" }, { value: 3, label: "3次" }],
        templateOptions: [],
        fishboneData: [],
        variableList: [],
        showMore: false,
        showEllipsis: false,
        isCollectionType: false,
        columns: [],
        // 告警指标项列表
        indicatorItemPage: [],
        // 所有指标项列表
        allIndicatorItems: [],
        resourceDeleted: false,
        noticeMethodOptions: [],
        updateForm: {
          expressions: {},
        },
        updateRules: {
          expressions: [
            { required: true, validator: validateUpdateDetectorExpression, trigger: 'change'  }
          ],
        },
        alarmValuesTabName: "indicatorItemPage",
        updateAlarmRuleVisible: false,
        saveAlarmRuleLoading: false
      }
    },
    computed: {
      form() {
        return this.formData()
      },
    },
    created() {
      this.init()
    },
    methods: {
      init() {
        const { showMore, showEllipsis } = initFishboneData(this.fishboneData, this.form)
        this.showMore = showMore
        this.showEllipsis = showEllipsis

        if (this.form.detectorExpression?.isOffAlarm) {
          this.getMetricsIfOffline();
        } else {
          if (this.form.indicatorId != null && this.form.indicatorId != '') {
            this.getMetrics();
          }
        }
        const formName = this.__getMetaForm(this.form.resourceClass, "RESOURCE", "performance");
        this.$isResourceDeleted({
          form: formName,
          id: this.form.resourceId,
        }).then(({ resourceStatus, res }) => {
          if (resourceStatus === "deleted") {
            this.resourceDeleted = true
          } else {
            this.resourceDeleted = false
          }
        })

        ensureLineLeftPosition(this.fishboneData)
        this.getNodeTemplateList()
        this.queryNoticeMethodOptions()
      },
      getNodeTemplateList() {
        if (!this.form.detectorExpression.resourceClass) {
          this.templateOptions = []
          return
        }
        return moTemplateService.queryTemplateList({
          filters: [],
          pageNum: 1,
          pageSize: 100,
          resourceClass: this.form.detectorExpression.resourceClass
        }).then(res => {
          if (res.status == 200) {
            const templateList = res.data.rows
            this.templateOptions = []
            templateList && templateList.length > 0 && templateList.forEach(item => {
              this.templateOptions.push({
                label: item.label,
                value: item.id,
                isDefault: item.isDefault,
              })
            })
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      },
      formatterTime(time) {
        if (!time) {
          return ''
        }
        return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
      },
      formatValue(args = {}) {
        const { row } = args;
        return formatUnit({ vm: this, ...row });
      },
      downFile(fileCode) {
        fileService.download(fileCode)
      },
      popAlarmRuleDetail() {
        this.alarmRuleDetailVisible = true
      },
      toMetricsDetail() {
        this.$toPage({
          name: 'metricsDetail',
          params: {
            selectClass: this.form.resourceClass,
            id: this.form.indicatorId
          }
        })
      },
      openAddKbDialog() {
        this.$emit('openAddKbDialog')
      },
      openSearchKbDialog() {
        this.$emit('openSearchKbDialog')
      },
      downFile(fileCode) {
        fileService.download(fileCode)
      },
      showRecoverChart(row) {
        this.newMetricsForm.resourceClass = row.resourceClass
        this.newMetricsForm.resourceId = row.resourceId
        this.newMetricsForm.indicatorName = row.indicatorName
        this.newMetricsForm.itemName = row.itemName
        this.newMetricsForm.alias = row.keyValue != null && row.keyValue != '' ? row.indicatorLabel + '-' + row.itemLabel + '-' + row.keyValue : row.indicatorLabel + '-' + row.itemLabel
        this.newMetricsForm.unit = row.unit
        this.newMetricsForm.keyValue = row.keyValue
        this.showRecoverChartVisible = true
      },
      showAlarmChart(row) {
        this.newMetricsForm.resourceClass = row.resourceClass
        this.newMetricsForm.resourceId = row.resourceId
        this.newMetricsForm.indicatorId = row.indicatorId
        this.newMetricsForm.indicatorName = row.indicatorName
        this.newMetricsForm.itemName = row.itemName
        this.newMetricsForm.alias = row.keyValue != null && row.keyValue != '' ? row.indicatorLabel + '-' + row.itemLabel + '-' + row.keyValue : row.indicatorLabel + '-' + row.itemLabel
        this.newMetricsForm.unit = row.unit
        this.newMetricsForm.keyValue = row.keyValue
        this.newMetricsForm.lastValue = row.value
        this.newMetricsForm.lastTime = this.form.alarmTime
        this.showAlarmChartVisible = true
      },
      getMetrics() {
        metricsService.getMetrics(this.form.indicatorId).then(res => {
          if (res.status == 200) {
            const metricsItems = res.data.items
            this.isCollectionType = res.data.type == 'collection'
            this.columns = res.data.items.map(item => ({
              ...item,
              name: item.name,
              label: item.label,
            }))
            this.indicatorItemPage = []
            this.allIndicatorItems = [];
            if (this.form.alarmValue) {
              // const alarmValue = JSON.parse(this.form.alarmValue)
              this.form.alarmValue.forEach(item => {
                const entry = Object.entries(item)[0];
                const indicatorItemName = entry[0];
                const indicatorItemValue = entry[1];
                const indicatorItem = metricsItems.find(
                  (c) => c.name === indicatorItemName
                );

                // 如果存在该指标项
                if (indicatorItem) {
                  const detectorExpression = getObject(
                    this.form.detectorExpression
                  );
                  const expressions = getObject(detectorExpression.expressions);
                  const filters = getArray(expressions.filters);

                  if (filters.length > 0) {
                    const newItem = {
                      resourceClass: this.form.resourceClass,
                      resourceId: this.form.resourceId,
                      indicatorId: res.data.id,
                      indicatorName: res.data.name,
                      indicatorLabel: res.data.label,
                      itemName: indicatorItemName,
                      itemLabel: indicatorItem.label,
                      dataType: indicatorItem.dataType,
                      value: indicatorItemValue,
                      unit: indicatorItem.unit,
                      keyValue:
                        this.form.indicatorKey != null &&
                        this.form.indicatorKey !== ""
                          ? this.form.indicatorKey.split(":")[0]
                          : "",
                      keyValueLabel:
                        this.form.indicatorKey != null &&
                        this.form.indicatorKey !== ""
                          ? this.form.indicatorKey.split(":").slice(1).join(":")
                          : "",
                      dict: indicatorItem.dict,
                    };
                    const target = filters.find(
                      (item) => item.column === indicatorItemName
                    );

                    // 如果在 filters 存在，即告警规则中存在该指标项，则添加到告警指标项列表中
                    if (target) {
                      this.indicatorItemPage.push({ ...newItem });
                    }

                    // 添加到 allIndicatorItems 中，即在所有指标项中展示
                    this.allIndicatorItems.push({ ...newItem });
                  }
                }
              })
            }
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      },
      getMetricsIfOffline() {
        const config = { filters: [], pageNum: 1, pageSize: 10000, sort: { column: "updatedTime", order: "desc" }, selectClass: this.form.resourceClass };

        return metricsService.queryMetricsList(config, true).then(res => {
          if (res.status == 200) {
            const rows = res.data.rows;

            this.indicatorItemPage = []

            if (this.form.alarmValue) {
              this.form.alarmValue.forEach(alarmValueItem => {
                let indicator = null;
                let indicatorItem = null;

                indicator = rows.find((row) => row.name === alarmValueItem.indicator);

                if (indicator) {
                  indicatorItem = indicator.items.find((item) => item.name === alarmValueItem.indicatorItem);
                }

                this.indicatorItemPage.push({
                  indicatorLabel: indicator?.label,
                  itemName: indicatorItem?.name,
                  keyValue: this.form.indicatorKey != null && this.form.indicatorKey !== ''? this.form.indicatorKey.split(':')[0]: '',
                  keyValueLabel: this.form.indicatorKey != null && this.form.indicatorKey !== ''? this.form.indicatorKey.split(':').slice(1).join(':'): '',
                  value: alarmValueItem?.value,
                  unit: indicatorItem?.unit || "",
                  resourceClass: this.form.resourceClass,
                  resourceId: this.form.resourceId,
                  indicatorId: indicator?.id,
                  indicatorName: indicator?.name,
                  itemLabel: indicatorItem?.label,
                  dataType: indicatorItem?.dataType,
                  dict: indicatorItem.dict
                })
              })
            }
          } else {
            this.$errorTip(res.message)
          }
        })
      },
      queryNoticeMethodOptions() {
        const config = {
          pageNum: 1,
          pageSize: 10000,
          filters: [],
          order: "",
          sort: { column: "updatedTime", order: "desc" },
          noticeType: "alarm",
        };

        return noticeMethodService.queryConfigList(config).then((res) => {
          if (res.status == 200) {
            this.noticeMethodOptions = res.data.rows.map(
              (item) => {
                return {
                  label: item.label,
                  value: item.id,
                };
              }
            );
          } else {
            this.$errorTip(res.message);
          }
        });
      },
      async toPerformanceDetail() {
        if(!this.form.resourceLabel) {
          return
        }
        const formName = this.__getMetaForm(this.form.resourceClass, "RESOURCE", "performance");
        if(formName === 'perf_default') {
          this.$message.warning(this.__getMetaLabel(this.form.resourceClass) + "不可跳转性能详情页")
          return
        }
        const { resourceStatus, res } = await this.$isResourceDeleted({
          form: formName,
          id: this.form.resourceId,
        });

        if (resourceStatus === "exist") {
          this.$toPage({ name: "performanceDetail", params: { meta: this.form.resourceClass, template: 'resource', id: this.form.resourceId} });
        } else if (resourceStatus === "deleted") {
          this.$message.warning("该资源已删除");
        } else if (resourceStatus === "requestFailed") {
          this.$error("读取资源失败", res);
        }
      },
      updateAlarmRuleDialog() {
        alarmRuleService.getAlarmRule(this.form.detectorId).then(res => {
          if(res.status == 200) {
            this.updateForm = res.data
            this.updateAlarmRuleVisible = true
          } else {
            this.$errorTip(res.message)
          }
        })
      },
      saveAlarmRule() {
        this.$refs.updateForm.validate(valid => {
          if(valid) {
            this.$hiteConfirm('修改后，该告警规则所触发的告警都将恢复！确认修改吗?', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              this.saveAlarmRuleLoading = true
              alarmRuleService.editAlarmRule(this.updateForm).then(res => {
                if (res.status === 200) {
                  this.$message({
                    message: "修改成功",
                    type: 'success'
                  });
                  this.updateAlarmRuleVisible = false
                  this.$emit('refreshAlarmStatus')
                } else {
                  this.$errorTip(res.message)
                }
              }).finally(() => {
                this.saveAlarmRuleLoading = false
              })
            }).catch(() => {
              this.$message({
                type: 'info',
                message: '已取消操作'
              })
            })
          } else {
            return false
          }
        })
      }
    }
  }
</script>

<style lang="scss" scoped>
.el-tabs-alarm-values {
  ::v-deep {
    .el-tabs__header {
      border-bottom: none;
      margin-bottom: 0;
      .el-tabs__item {
        background: var(--roleinfo-left-tab-bg-color) !important;
        &.is-active {
          background: transparent !important;
          border-bottom-color: var(--el-collapse-item-border-color) !important;
        }
      }
    }
  }
}

.form-item-alarm-value {
  ::v-deep {
    .el-form-item__label {
      line-height: 1 !important;
      padding-top: 9px !important;
      white-space: normal !important;
    }
  }
}
</style>
