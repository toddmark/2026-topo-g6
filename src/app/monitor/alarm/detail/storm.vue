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
            <hite-row>
              <hite-col :span="24">
                <hite-form-item label="告警规则" prop="alarmLabel">
                  <hite-input
                    v-model="form.alarmLabel"
                    type="textarea"
                    :rows="1"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <!-- second row -->
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="告警类型" prop="alarmType">
                  <hite-select
                    v-model="form.alarmType"
                    enum="monitor_detector_type"
                    disabled
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="告警等级" prop="alarmLevel">
                  <alarm-label :value="form.alarmLevel"></alarm-label>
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
            <hite-form-item label="">
              <hite-static-table
                key="storm"
                :value="stormAlarmTable"
                :config="stormAlarmTableConfig"
              >
                <template v-slot:row="data">
                  <span v-if="data.column.name == 'value'">
                    {{ data.row.value ? data.row.value : ''  }}
                  </span>
                </template>
              </hite-static-table>
            </hite-form-item>
          </main>
        </hite-collapse-item>

        <hite-collapse-item
          title="告警规则"
          name="3"
        >
          <main class="content">
            <hite-row>
              <div class="net-storm-card clearfix">
                <span class="title">设备指标</span>
                <el-col :span="12">
                  <hite-form-item
                    label="CPU平均使用率(%)"
                    class="el-form-item-with-ckb"
                  >
                    <el-input-number
                      class="w95"
                      controls-position="right"
                      :disabled="true"
                      v-model="form.detectorExpression.cpu"
                      :min="0"
                      :max="100"
                    ></el-input-number>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="运行状态">
                    <el-checkbox
                      style="margin-left: 6%;"
                      :disabled="true"
                      v-model="form.detectorExpression.connectedEnable"
                    ></el-checkbox>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item
                    label="端口接收广播包(pps)"
                    class="el-form-item-with-ckb"
                  >
                    <el-input-number
                      class="w95"
                      controls-position="right"
                      :disabled="true"
                      v-model="form.detectorExpression.inPkt"
                      :min="0"
                      :max="99999999"
                    ></el-input-number>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item
                    label="端口发送广播包(pps)"
                    class="el-form-item-with-ckb"
                  >
                    <el-input-number
                      class="w95"
                      controls-position="right"
                      :disabled="true"
                      v-model="form.detectorExpression.outPkt"
                      :min="0"
                      :max="99999999"
                    ></el-input-number>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item
                    label="端口接受丢包数(pps)"
                    class="el-form-item-with-ckb"
                  >
                    <el-input-number
                      class="w95"
                      controls-position="right"
                      :disabled="true"
                      v-model="form.detectorExpression.inDiscard"
                      :min="0"
                      :max="99999999"
                    ></el-input-number>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item
                    label="端口发送丢包数(pps)"
                    class="el-form-item-with-ckb"
                  >
                    <el-input-number
                      class="w95"
                      controls-position="right"
                      :disabled="true"
                      v-model="form.detectorExpression.outDiscard"
                      :min="0"
                      :max="99999999"
                    ></el-input-number>
                  </hite-form-item>
                </el-col>
              </div>

              <div class="net-storm-card clearfix">
                <span class="title">采集器指标</span>
                <el-col :span="12">
                  <hite-form-item label="接收广播包(pps)">
                    <el-input-number
                      class="w95"
                      :disabled="true"
                      controls-position="right"
                      v-model="form.detectorExpression.collectorInPkt"
                      :readonly="true"
                      :min="0"
                      :max="99999999"
                    ></el-input-number>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="采集器">
                    <samplingSelect
                      style="width: 94%;float: right;"
                      :disabled="true"
                      v-model="form.detectorExpression.collectorId"
                    ></samplingSelect>
                  </hite-form-item>
                </el-col>
              </div>

              <div class="net-storm-card clearfix">
                <span class="title">风暴触发设置</span>
                <el-col :span="12">
                  <hite-form-item
                    label="风暴触发门限(%)"
                    class="storm-detect"
                  >
                    <el-input-number
                      class="w95"
                      :disabled="true"
                      controls-position="right"
                      :min="0"
                      :max="100"
                      v-model="form.detectorExpression.stormRate"
                    />
                  </hite-form-item>
                </el-col>
              </div>
            </hite-row>
          </main>
        </hite-collapse-item>
        <hite-collapse-item
          title="所有告警"
          name="4"
          class="fishbone-collapse-item"
        >
          <main class="fishbone-box">
            <div class="fishbone">
              <svg-icon
                :icon-class="
                  $$theme == 'dark'
                    ? 'fishbone-body-dark'
                    : 'fishbone-body-light'
                "
                style="width: 1241px; height: 353px"
              />
              <svg-icon
                :icon-class="
                  $$theme == 'dark'
                    ? 'fishbone-add-kb-dark'
                    : 'fishbone-add-kb-light'
                "
                class="fishbone-add-kb"
                title="新增知识"
                style="width: 40px; height: 40px"
                @click="openAddKbDialog"
              />
              <svg-icon
                :icon-class="
                  $$theme == 'dark'
                    ? 'fishbone-kb-search-dark'
                    : 'fishbone-kb-search-light'
                "
                class="fishbone-kb-search"
                title="知识查询"
                style="width: 52px; height: 52px"
                @click="openSearchKbDialog"
              />

              <a
                @click="
                  $toPage({
                    name: 'alarmHistoryPage',
                    params: {
                      resourceId: form.resourceId,
                      detectorId: form.detectorId,                   
                    },
                    query: { alarmType: form.alarmType, source: 'alarmDetail', isOffAlarm: form.detectorExpression && form.detectorExpression.isOffAlarm? true: false },
                  })
                "
                style="color: #39adff"
                class="to-more-page"
                v-if="showMore"
              >
                更多
              </a>

              <template v-for="(item, index) in fishboneData">
                <div
                  class="fishbone-data-item fishbone-data-item-top"
                  :style="'left: ' + item.left + 'px'"
                  :key="item.id"
                  v-if="index % 2 == 0"
                >
                  <div class="fishbone-data-item-text">
                    <div class="fishbone-data-item-text-icon">
                      <svg-icon
                        :icon-class="
                          $$theme == 'dark'
                            ? 'fishbone-text-dark'
                            : 'fishbone-text-light'
                        "
                        class="fishbone-text"
                        style="width: 194px; height: 36px"
                      />
                    </div>
                    <div
                      :class="[
                        'fishbone-data-item-text-content',
                        { current: item.isCurrent },
                      ]"
                      @click="goDetail(item)"
                    >
                      {{ formatterTime(item.alarmTime) }}
                    </div>
                  </div>
                  <div class="fishbone-data-item-line">
                    <svg-icon
                      icon-class="fishbone-line-top"
                      class="fishbone-line-top"
                      style="width: 38px; height: 67px"
                    />
                    <div
                      class="fishbone-line-unrecover-div"
                      v-if="item.alarmStatus == 'ALARM'"
                    >
                      <svg-icon
                        icon-class="fishbone-line-unrecover"
                        class="fishbone-line-unrecover"
                        style="width: 20px; height: 20px"
                      />
                    </div>
                  </div>
                </div>
                <div
                  class="fishbone-data-item fishbone-data-item-bottom"
                  :style="'left: ' + item.left + 'px'"
                  :key="item.id"
                  v-else
                >
                  <div class="fishbone-data-item-line">
                    <svg-icon
                      icon-class="fishbone-line-bottom"
                      class="fishbone-line-bottom"
                      style="width: 37px; height: 67px"
                    />
                    <div
                      class="fishbone-line-unrecover-div"
                      v-if="item.alarmStatus == 'ALARM'"
                    >
                      <svg-icon
                        icon-class="fishbone-line-unrecover"
                        class="fishbone-line-unrecover"
                        style="width: 20px; height: 20px"
                      />
                    </div>
                  </div>
                  <div class="fishbone-data-item-text">
                    <div class="fishbone-data-item-text-icon">
                      <svg-icon
                        :icon-class="
                          $$theme == 'dark'
                            ? 'fishbone-text-dark'
                            : 'fishbone-text-light'
                        "
                        class="fishbone-text"
                        style="width: 194px; height: 36px"
                      />
                    </div>
                    <div
                      :class="[
                        'fishbone-data-item-text-content',
                        { current: item.isCurrent },
                      ]"
                      @click="goDetail(item)"
                    >
                      {{ formatterTime(item.alarmTime) }}
                    </div>
                  </div>
                </div>
              </template>
              <div class="more-symbol-wrapper" v-if="showEllipsis">
                <div class="more-symbol"></div>
                <div class="more-symbol"></div>
                <div class="more-symbol"></div>
              </div>
            </div>
          </main>
        </hite-collapse-item>
        <hite-collapse-item title="留言信息" name="5">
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
  </section>
</template>

<script>
  import { syslogLevel, syslogType } from '@/app/monitor/moSetting/sampling/constant.js';
  import fileService from "@/api/file/fileService.js";
  import moTemplateService from "@/api/monitor/moTemplateService.js";
  import metricsService from '@/api/monitor/metricsService.js';
  import { isObject } from "@/utils/index.js";
  import utils from '@/utils/utils.js'
  import AlarmLabel from '@/app/components/alarm/label';
  import samplingSelect from "@/app/components/sampling-select/index.vue";

  export default {
    components: {
      AlarmLabel,
      samplingSelect,
    },
    props: {
      form: {
        type: Object
      },
      showfilterPanel: {
        type: Boolean,
        default: true
      },
    },
    data() {
      return {
        indicatorItemTableConfig: {
          selectMode: false,
          columns: [
            { name: "indicatorLabel", label: "指标名称", width: 100 },
            // { name: "itemName", label: "指标项标识", width: 80 },
            { name: "itemLabel", label: "指标项名称", width: 100 },
            {
              name: "keyValue", label: "键值", width: 80, hidden: () => {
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
                  return row.dataType != 'string' && row.dataType != 'enum' && !row.isKey && row.dataType != 'timetick' && (row.indicatorName != 'host_info' || (row.indicatorName == 'host_info' && row.itemName != 'uptime')) && (row.indicatorName != 'system' || (row.indicatorName == 'system' && row.itemName != 'upTime'));
                }
              },
              {
                label: "实时数据", icon: "&#xe632;", act: this.showAlarmChart, hide: true, validate: (row, index) => {
                  return row.dataType != 'string' && row.dataType != 'enum' && !row.isKey && row.dataType != 'timetick' && row.indicatorName != 'ip_status' && row.indicatorName != 'dev_status' && this.form.resourceClass != 'Link' && this.form.resourceClass != 'PhysicalLink' && (row.indicatorName != 'host_info' || (row.indicatorName == 'host_info' && row.itemName != 'uptime')) && (row.indicatorName != 'system' || (row.indicatorName == 'system' && row.itemName != 'upTime'));
                }
              }
            ]
          },
          sort: { column: 'value', order: 'desc' },
          pageNum: 1,
          pageSize: 15,
        },
        trapTableConfig: {
          selectMode: false,
          columns: [
            { name: "key", label: "OID", width: 120, sortable: false },
            { name: "value", label: "当前值", width: 120, sortable: false },
            { name: "description", label: "描述", width: 180, sortable: false }
          ],
          sort: {},
        },
        ipTableConfig: {
          selectMode: false,
          columns: [
            { name: "ip", label: "IP地址", sortable: false },
            { name: "mac", label: "MAC地址", sortable: false },
            { name: "linkIp", label: "接入设备", sortable: false },
            { name: "linkPort", label: "接入端口", sortable: false }
          ],
          sort: {},
        },
        stormAlarmTableConfig: {
          selectMode: false,
          height: 330,
          columns: [
            { name: "resourceLabel", label: "资源名称", width: 120, sortable: false },
            { name: "ip", label: "管理IP", width: 120, sortable: false },
            { name: "portName", label: "端口名称", width: 120, sortable: false },
            { name: "indicator", label: "指标名称", width: 120, sortable: false },
            { name: "value", label: "监测值", type: "template", width: 180, sortable: false }
          ],
          sort: {},
        },
        syslogLevel,
        syslogType,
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
        ipAlarmValueList: [],
        ipAlarmRuleList: [],
        isCollectionType: false,
        columns: [],
        indicatorItemPage: [],
      }
    },
    computed: {
      stormAlarmTable() {
        const result = [];
        this.form.alarmValue.map(item => {

          // console.log("🚀 ~ stormAlarmTable ~ Object.keys(item):", Object.keys(item), item.ip)
          for (let key of Object.keys(item)) {
            if (key === 'connector') {
              const originData = {
                resourceLabel: item.resourceLabel || item.ip,
                ip: item.ip,
                portName: item.portName,
              }
              if (item[key]) {
                //connector: true
                if (item.cpu && item.cpuException) {
                  if (!result.map(item => item.ip).includes(item.ip)) {
                    result.push({
                      ...originData,
                      indicator: "CPU平均使用率",
                      portName: "--",
                      value: `${item.cpu ? item.cpu + '%' : ''}`
                    })
                  }
                }
                if (item.inPkt && item.inPktException) {
                  result.push({
                    ...originData,
                    indicator: "最大进广播包",
                    value: `${item.inPkt ? item.inPkt : ''}pps`
                  })
                }
                if (item.outPkt && item.outPktException) {
                  result.push({
                    ...originData,
                    indicator: "最大出广播包",
                    value: `${item.outPkt ? item.outPkt + 'pps' : ''}`
                  })
                }
                if (item.outDiscard && item.outDiscardException) {
                  result.push({
                    ...originData,
                    indicator: "端口发送丢包数",
                    value: `${item.inDiscard ? item.inDiscard + 'pps' : ''}`
                  })
                }
                if (item.inDiscard && item.inDiscardException) {
                  result.push({
                    ...originData,
                    indicator: "端口接受丢包数",
                    value: `${item.inDiscard ? item.inDiscard + 'pps' : ''}`
                  })
                }
              } else {
                //connector: false
                if (!result.map(item => item.ip).includes(item.ip)) {
                  result.push({
                    ...originData,
                    portName: "--",
                    indicator: "通断状态",
                    value: "断开"
                  })
                }
              }
            }
          }
        });

        return result;
      },
    },
    created() {
      this.init()
    },
    methods: {
      init() {
        this.fishboneData = []
        if (this.form.historyAlarmList && this.form.historyAlarmList.length > 0) {
          //如果查询到的历史告警条数超过8条，显示更多按钮(无论当前告警在不在里面，因为如果不在则说明实际历史告警条数比查询到的更多)
          if (this.form.historyAlarmList.length > 8) {
            this.showMore = true;
          }
          const index = this.form.historyAlarmList.findIndex(h => h.id == this.form.id)
          if (index < 0 || index > 7) { // 当前告警不在最新8条告警中时，需要显示为：当前告警(鱼尾) ... 最新7条告警(鱼头)
            this.showEllipsis = true
            for (let i = 0; i < 7; i++) {
              const item = this.form.historyAlarmList[i]
              this.fishboneData.push({
                id: item.id,
                isCurrent: false,
                alarmTime: item.alarmTime,
                alarmStatus: item.alarmStatus,
                left: 0
              })
            }
            this.fishboneData.push({
              id: this.form.id,
              isCurrent: true,
              alarmTime: this.form.alarmTime,
              alarmStatus: this.form.alarmStatus,
              left: 0
            })
          } else { // 当前告警在最新8条告警中时，仅需要显示最新8条告警
            this.showEllipsis = false
            let len = Math.min(this.form.historyAlarmList.length, 8)
            for (let i = 0; i < len; i++) {
              const item = this.form.historyAlarmList[i]
              this.fishboneData.push({
                id: item.id,
                isCurrent: i === index,
                alarmTime: item.alarmTime,
                alarmStatus: item.alarmStatus,
                left: 0
              })
            }
          }
        } else {
          this.showMore = false
          this.showEllipsis = false
          this.fishboneData.push({
            id: this.form.id,
            isCurrent: true,
            alarmTime: this.form.alarmTime,
            alarmStatus: this.form.alarmStatus,
            left: 0
          })
        }
        if (this.form.alarmType == 'perf') {
          if (this.form.detectorExpression?.isOffAlarm) {
            this.getMetricsIfOffline();
          } else {
            if (this.form.indicatorId != null && this.form.indicatorId != '') {
              this.getMetrics();
            }
          }
        }
        if (this.form.alarmType == 'trap') {
          this.variableList = []
          if (this.form.alarmValue && this.form.alarmValue.variable != null) {
            for (let [k, v] of Object.entries(this.form.alarmValue.variable)) {
              this.variableList.push({
                key: k,
                value: v,
                description: ''
              })
            }
          }
        }
        if (this.form.alarmType === "ip") {
          if (isObject(this.form.alarmValue) && Object.keys(this.form.alarmValue).length > 0) {
            this.ipAlarmValueList = [this.form.alarmValue];
          }

          if (this.form.detectorExpression) {
            this.ipAlarmRuleList = [this.form.detectorExpression]
          }
        }
        this.ensureLineLeftPosition()
        this.getNodeTemplateList()
      },
      ensureLineLeftPosition() {
        const fishboneLen = this.fishboneData.length
        for (let i = 0; i < fishboneLen; i++) {
          const item = this.fishboneData[i]
          if (fishboneLen == 1) {
            item.left = 542 - 60
          } else if (fishboneLen == 2) {
            if (i == 0) {
              item.left = 640 - 60
            } else if (i == 1) {
              item.left = 444 - 60
            }
          } else if (fishboneLen == 3) {
            if (i == 0) {
              item.left = 798 - 60
            } else if (i == 1) {
              item.left = 602 - 60
            } else if (i == 2) {
              item.left = 406 - 60
            }
          } else if (fishboneLen == 4) {
            if (i == 0) {
              item.left = 836 - 60
            } else if (i == 1) {
              item.left = 640 - 60
            } else if (i == 2) {
              item.left = 444 - 60
            } else if (i == 3) {
              item.left = 248 - 60
            }
          } else if (fishboneLen == 5) {
            if (i == 0) {
              item.left = 1029 - 60
            } else if (i == 1) {
              item.left = 820 - 60
            } else if (i == 2) {
              item.left = 612 - 60
            } else if (i == 3) {
              item.left = 405 - 60
            } else if (i == 4) {
              item.left = 197 - 60
            }
          } else if (fishboneLen == 6) {
            if (i == 0) {
              item.left = 1028 - 60
            } else if (i == 1) {
              item.left = 857 - 60
            } else if (i == 2) {
              item.left = 685 - 60
            } else if (i == 3) {
              item.left = 515 - 60
            } else if (i == 4) {
              item.left = 343 - 60
            } else if (i == 5) {
              item.left = 172 - 60
            }
          } else if (fishboneLen == 7) {
            if (i == 0) {
              item.left = 1031 - 60
            } else if (i == 1) {
              item.left = 887 - 60
            } else if (i == 2) {
              item.left = 745 - 60
            } else if (i == 3) {
              item.left = 601 - 60
            } else if (i == 4) {
              item.left = 459 - 60
            } else if (i == 5) {
              item.left = 316 - 60
            } else if (i == 6) {
              item.left = 172 - 60
            }
          } else if (fishboneLen == 8) {
            if (i == 0) {
              item.left = 1032 - 60
            } else if (i == 1) {
              item.left = 908 - 60
            } else if (i == 2) {
              item.left = 792 - 60
            } else if (i == 3) {
              item.left = 664 - 60
            } else if (i == 4) {
              item.left = 541 - 60
            } else if (i == 5) {
              item.left = 416 - 60
            } else if (i == 6) {
              item.left = 296 - 60
            } else if (i == 7) {
              item.left = 170 - 60
            }
          }
        }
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
      downFile(fileCode) {
        fileService.download(fileCode)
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
      goDetail(item) {
        if (item.isCurrent) {
          return
        }
        this.$toPage({
          name: 'alarmDetail',
          params: {
            id: item.id
          }
        })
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
              label: item.label + (item.unit != null && item.unit != '' ? '(' + item.unit + ')' : ''),
            }))
            this.indicatorItemPage = []
            if (this.form.alarmValue) {
              // const alarmValue = JSON.parse(this.form.alarmValue)
              this.form.alarmValue.forEach(item => {
                const entry = Object.entries(item)[0]
                const indicatorItemName = entry[0]
                const indicatorItemValue = entry[1]
                const indicatorItem = metricsItems.find(c => c.name === indicatorItemName)
                this.indicatorItemPage.push({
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
                  keyValue: this.form.indicatorKey,
                  dict: indicatorItem.dict
                })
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
                  keyValue: this.form.indicatorKey,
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
    }
  }
</script>
