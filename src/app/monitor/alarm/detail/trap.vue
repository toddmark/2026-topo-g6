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
                  <hite-input
                    v-if="
                      !__isMeta(form.resourceClass, 'database') &&
                      !__isMeta(form.resourceClass, 'middleware') &&
                      !__isMeta(form.resourceClass, 'device') &&
                      $hasPermission('monitor:performance:view')
                    "
                    v-model="form.resourceLabel"
                    :readonly="true"
                    :class="{
                      'router-input': form.resourceLabel && !this.isUseInDialog,
                    }"
                    @click.native="toPerformanceDetail"
                  ></hite-input>
                  <hite-input
                    v-model="form.resourceLabel"
                    :readonly="true"
                    v-else
                  ></hite-input>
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
                <hite-form-item label="管理IP">
                  <hite-input v-model="form.resourceIp" :readonly="true"></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="SNMP版本" prop="version">
                  <hite-select
                    v-model="form.alarmValue.version"
                    :options="snmpOptions"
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
            <hite-row>
              <hite-col :span="24">
                <hite-form-item label="主题" prop="theme">
                  <hite-input
                    :value="form.alarmValue != null? form.alarmValue.label: ''"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-collapse-item>
        <hite-collapse-item title="告警值" name="2">
          <main class="content">
            <hite-row
              v-if="
                form.alarmValue &&
                form.alarmValue.version == 'V1'
              "
            >
              <hite-col :span="12">
                <hite-form-item label="Trap类型" prop="ruleTrapType">
                  <hite-select
                    :value="form.alarmValue && form.alarmValue.type"
                    enum="generic_trap"
                    disabled
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="企业OID" prop="ruleOid">
                  <hite-input
                    :value="form.alarmValue && form.alarmValue.oid"
                    readonly
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <hite-row v-if="form.alarmValue && form.alarmValue.version == 'V1'">
              <hite-col :span="12">
                <hite-form-item label="企业特征码" prop="specificTrap">
                  <hite-input
                    :value="form.alarmValue && form.alarmValue.specificTrap"
                    readonly
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <hite-row>
              <hite-form-item label="告警值">
                <hite-static-table
                  ref="trapTable"
                  :value="variableList"
                  :config="trapTableConfig"
                  key="2"
                >
                </hite-static-table>
              </hite-form-item>
            </hite-row>
            <template v-if="form.alarmStatus === 'RECOVER'">
              <template
                v-if="form.dataSource.recoverSource == TRAP_RECOVER_SOURCE"
              >
                <hite-row v-if="isShowRecoverSource">
                  <hite-col :span="24">
                    <hite-form-item label="恢复来源" prop="recoverSource">
                      <hite-input
                        :value="trapLog.label"
                        readonly
                        :class="{
                          'router-input': trapLog.label,
                        }"
                        @click.native="
                          toTrapLogDetail({ id: trapLog.id })
                        "
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row
                  v-if="form.recoverValue && form.recoverValue.version == 'V1'"
                >
                  <hite-col :span="12">
                    <hite-form-item label="Trap类型" prop="ruleTrapType">
                      <hite-select
                        :value="form.recoverValue && form.recoverValue.type"
                        enum="generic_trap"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="企业OID" prop="ruleOid">
                      <hite-input
                        :value="form.recoverValue && form.recoverValue.oid"
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row
                  v-if="form.recoverValue && form.recoverValue.version == 'V1'"
                >
                  <hite-col :span="12">
                    <hite-form-item label="企业特征码" prop="specificTrap">
                      <hite-input
                        :value="
                          form.recoverValue && form.recoverValue.specificTrap
                        "
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="isShowTrapRecoverVariableList">
                  <hite-form-item label="恢复值">
                    <hite-static-table
                      ref="trapTable"
                      :value="trapRecoverVariableList"
                      :config="trapTableConfig"
                      key="trapTable"
                    >
                    </hite-static-table>
                  </hite-form-item>
                </hite-row>
              </template>
              <hite-row
                v-else-if="
                  form.dataSource.recoverSource == OFFLINE_RECOVER_SOURCE &&
                  isShowOfflineRecoverValueList
                "
              >
                <hite-form-item label="恢复值">
                  <hite-static-table
                    ref="perfRecoverTable"
                    :value="offlineRecoverValueList"
                    :config="offlineRecoverTableConfig"
                    key="perfRecoverTable"
                  >
                    <template v-slot:row="data">
                      <hite-cell-tooltip
                        v-if="['value'].includes(data.column.name)"
                        :value="
                          getDisplayValue({ row: data.row, column: data.column })
                        "
                      />
                    </template>
                  </hite-static-table>
                </hite-form-item>
              </hite-row>
            </template>
          </main>
        </hite-collapse-item>

        <hite-collapse-item
          title="告警规则"
          name="3"
        >
          <main class="content">
            <hite-row
              v-if="
                form.alarmValue &&
                form.alarmValue.version == 'V1'
              "
            >
              <hite-col :span="12">
                <hite-form-item label="Trap类型" prop="ruleTrapType">
                  <hite-select
                    :value="form.alarmValue && form.alarmValue.ruleTrapType"
                    enum="generic_trap"
                    disabled
                  ></hite-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="企业OID" prop="ruleOid">
                  <hite-input
                    :value="form.alarmValue && form.alarmValue.ruleOid"
                    readonly
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <hite-row v-if="form.alarmValue && form.alarmValue.version == 'V1'">
              <hite-col :span="12">
                <hite-form-item label="企业特征码" prop="ruleSpecificTrap">
                  <hite-input :value="form.alarmValue && form.alarmValue.ruleSpecificTrap" readonly></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <hite-row>
              <hite-form-item label="参数设置">
                <hite-filter-panel
                  :value="form.detectorExpression"
                  :column-type="'input'"
                  :headerTitles="[
                    '参数',
                    'OID',
                    '比较符',
                    '阈值',
                    '关联条件',
                  ]"
                  columnType="input"
                  readonly
                ></hite-filter-panel>
              </hite-form-item>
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
  </section>
</template>

<script>
  import fileService from "@/api/file/fileService.js";
  import moTemplateService from "@/api/monitor/moTemplateService.js";
  import resourceService from "@/api/cmdb/resourceService.js";
  import utils from '@/utils/utils.js'
  import { getArray, getObject } from "@/utils/index";
  import AlarmLabel from '@/app/components/alarm/label';
  import FishboneChart from "@/app/monitor/alarm/detail/fishbone-chart.vue";
  import { ensureLineLeftPosition, initFishboneData } from "@/app/monitor/alarm/detail/common.js"
  import { TRAP_RECOVER_SOURCE, OFFLINE_RECOVER_SOURCE } from "./utils/constant";
  import { getOfflineRecoverTableConfigInTrapAlarm } from "./utils/config";
  import { getMetricsIfOffline, queryTrapInfo } from "./utils/request";

  export default {
    name: "TrapDetail",
    components: {
      AlarmLabel,
      FishboneChart
    },
    props: {
      hideMap: {
        type: Object,
        default: () => {
          return {};
        },
      },
    },
    inject: ['formData'],
    data() {
      return {
        trapTableConfig: {
          selectMode: false,
          columns: [
            { name: "key", label: "OID", width: 120, sortable: false },
            { name: "label", label: "释义", width: 120, sortable: false},
            { name: "value", label: "当前值", width: 120, sortable: false },
          ],
          sort: {},
        },
        offlineRecoverTableConfig: getOfflineRecoverTableConfigInTrapAlarm({
          vm: this,
        }),
        rules: {},
        alarmRuleDetailVisible: false,
        delayOptions: [{ value: 0, label: "0次" }, { value: 1, label: "1次" }, { value: 2, label: "2次" }, { value: 3, label: "3次" }],
        templateOptions: [],
        fishboneData: [],
        variableList: [],
        trapRecoverVariableList: [],
        offlineRecoverValueList: [],
        trapLog: {
          id: null,
          label: "",
        },
        showMore: false,
        showEllipsis: false,
        isCollectionType: false,
        TRAP_RECOVER_SOURCE,
        OFFLINE_RECOVER_SOURCE,
        columns: [],
        isUseInDialog: false,
        snmpOptions: [{
          label: 'V1',
          value: 'V1'
        }, {
          label: 'V2C',
          value: 'V2C'
        }],
      }
    },
    computed: {
      form() {
        return this.formData()
      },
      // 是否展示恢复来源
      isShowRecoverSource() {
        return Boolean(this.trapLog.label);
      },
      // 是否展示trap恢复值
      isShowTrapRecoverVariableList() {
        return (
          this.trapRecoverVariableList && this.trapRecoverVariableList.length > 0
        );
      },
      isShowOfflineRecoverValueList() {
        return (
          this.offlineRecoverValueList && this.offlineRecoverValueList.length > 0
        );
      }
    },
    created() {
      this.init()
      this.isUseInDialog = this.checkDialogContext();
    },
    methods: {
      init() {
        const { showMore, showEllipsis } = initFishboneData(this.fishboneData, this.form)
        this.showMore = showMore
        this.showEllipsis = showEllipsis

        this.variableList = []
        if (this.form.alarmValue && this.form.alarmValue.variable != null) {
          const oids = Object.keys(this.form.alarmValue.variable)
          this.$getTrapRecognize(oids).then(recogs => {
            for (let [k, v] of Object.entries(this.form.alarmValue.variable)) {
              let showValue = v
              const findOid = recogs[k]
              if(findOid && findOid.enumType === 5) { // 值类型是端口，需要显示描述
                if(this.form.resourceId != null) {
                  resourceService.getResourceById(this.form.resourceId, "ports").then(res => {
                    if (res.status == 200) {
                      // 物理端口
                      if (res.data.metaClass === "PhysicalLink") {
                        if (this.form.resourceIp === res.data.fromIp) {
                          showValue += "(" + res.data.fromPortName + ")"
                        } else {
                          showValue += "(" + res.data.toPortName + ")"
                        }
                      } else if(res.data.ports && res.data.ports.length > 0) {
                        const portInfo = res.data.ports.find(port => port.index == v)
                        if(portInfo && portInfo.name != null && portInfo.name !== '') {
                          showValue += "(" + portInfo.name + ")"
                        }
                      }
                    }
                    this.variableList.push({
                      key: k,
                      value: showValue,
                      label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                      originValue: v
                    })
                  })
                } else {
                  this.variableList.push({
                    key: k,
                    value: showValue,
                    label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                    originValue: v
                  })
                }
              } else if(findOid && findOid.enumType === 4) { // 值类型是OID，则根据值还需要在查询一边oid详情
                this.$getTrapRecognize([v]).then(recog => {
                  const oidDetail = recog[v]
                  if(oidDetail) {
                    showValue += "(" + (oidDetail.mibNodeLabel != null && oidDetail.mibNodeLabel !== ''? oidDetail.mibNodeLabel: oidDetail.mibNodeName) + ")"
                  }
                  this.variableList.push({
                    key: k,
                    value: showValue,
                    label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                    originValue: v
                  })
                })
              } else if(findOid && findOid.enumType === 2) { // 值类型是自定义字典，需要用翻译库oid的字典项翻译值
                if(findOid && findOid.enumList) {
                  const enumInfo = JSON.parse(findOid.enumList).find(option => option.value == v)
                  if(enumInfo) {
                    showValue += "(" +enumInfo.name + ")"
                  }
                }
                this.variableList.push({
                  key: k,
                  value: showValue,
                  label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                  originValue: v
                })
              } else if(findOid && findOid.enumType === 1) { // 值类型是系统字典，需要用系统字典项翻译值
                if(findOid && findOid.sysEnum) {
                  const dictInfo = this.$store.getters.dictionaryInfo[findOid.sysEnum].find(option => option.value == v)
                  if(dictInfo) {
                    showValue += "(" +dictInfo.label + ")"
                  }
                }
                this.variableList.push({
                  key: k,
                  value: showValue,
                  label: findOid? findOid.label: '',
                  originValue: v
                })
              } else { // 其它类型不翻译
                let label = ''
                if(findOid) {
                  label = findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName
                }
                this.variableList.push({
                  key: k,
                  value: showValue,
                  label: label,
                  originValue: v
                })
              }
            }
          })
        }

        if (this.form.alarmStatus === 'RECOVER') {
          // 由离线告警恢复
          if (this.form.dataSource.recoverSource === this.OFFLINE_RECOVER_SOURCE) {
            this.getPerfRecoverValueList();
          } else if (this.form.dataSource.recoverSource === this.TRAP_RECOVER_SOURCE) {
            // 由trap恢复告警
            this.initTrapRecoverVariableList();
            this.initTrapRecoverSource();
          }
        }

        ensureLineLeftPosition(this.fishboneData)
        this.getNodeTemplateList()
      },
      // 请求trap信息来源
      async initTrapRecoverSource() {
        const { trapId } = getObject(this.form.recoverValue);
        const { success, data, message } = await queryTrapInfo({
          trapId,
          vm: this,
        });

        if (success) {
          if (data && this.form.recoverValue) {
            this.trapLog = data;
          }
        } else {
          this.$errorTip(message);
        }
      },
      // 请求由trap恢复的oid数据
      initTrapRecoverVariableList() {
        this.trapRecoverVariableList = []

        if (this.form.recoverValue && this.form.recoverValue.variable != null) {
          const oids = Object.keys(this.form.recoverValue.variable)
          this.$getTrapRecognize(oids).then(recogs => {
            for (let [k, v] of Object.entries(this.form.recoverValue.variable)) {
              let showValue = v
              const findOid = recogs[k]
              if(findOid && findOid.enumType === 5) { // 值类型是端口，需要显示描述
                if(this.form.resourceId != null) {
                  resourceService.getResourceById(this.form.resourceId, "ports").then(res => {
                    if (res.status == 200) {
                      // 物理端口
                      if (res.data.metaClass === "PhysicalLink") {
                        if (this.form.resourceIp === res.data.fromIp) {
                          showValue += "(" + res.data.fromPortName + ")"
                        } else {
                          showValue += "(" + res.data.toPortName + ")"
                        }
                      } else if(res.data.ports && res.data.ports.length > 0) {
                        const portInfo = res.data.ports.find(port => port.index == v)
                        if(portInfo && portInfo.name != null && portInfo.name !== '') {
                          showValue += "(" + portInfo.name + ")"
                        }
                      }
                    }
                    this.trapRecoverVariableList.push({
                      key: k,
                      value: showValue,
                      label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                      originValue: v
                    })
                  })
                } else {
                  this.trapRecoverVariableList.push({
                    key: k,
                    value: showValue,
                    label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                    originValue: v
                  })
                }
              } else if(findOid && findOid.enumType === 4) { // 值类型是OID，则根据值还需要在查询一边oid详情
                this.$getTrapRecognize([v]).then(recog => {
                  const oidDetail = recog[v]
                  if(oidDetail) {
                    showValue += "(" + (oidDetail.mibNodeLabel != null && oidDetail.mibNodeLabel !== ''? oidDetail.mibNodeLabel: oidDetail.mibNodeName) + ")"
                  }
                  this.trapRecoverVariableList.push({
                    key: k,
                    value: showValue,
                    label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                    originValue: v
                  })
                })
              } else if(findOid && findOid.enumType === 2) { // 值类型是自定义字典，需要用翻译库oid的字典项翻译值
                if(findOid && findOid.enumList) {
                  const enumInfo = JSON.parse(findOid.enumList).find(option => option.value == v)
                  if(enumInfo) {
                    showValue += "(" +enumInfo.name + ")"
                  }
                }
                this.trapRecoverVariableList.push({
                  key: k,
                  value: showValue,
                  label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                  originValue: v
                })
              } else if(findOid && findOid.enumType === 1) { // 值类型是系统字典，需要用系统字典项翻译值
                if(findOid && findOid.sysEnum) {
                  const dictInfo = this.$store.getters.dictionaryInfo[findOid.sysEnum].find(option => option.value == v)
                  if(dictInfo) {
                    showValue += "(" +dictInfo.label + ")"
                  }
                }
                this.trapRecoverVariableList.push({
                  key: k,
                  value: showValue,
                  label: findOid? findOid.label: '',
                  originValue: v
                })
              } else { // 其它类型不翻译
                let label = ''
                if(findOid) {
                  label = findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName
                }
                this.trapRecoverVariableList.push({
                  key: k,
                  value: showValue,
                  label: label,
                  originValue: v
                })
              }
            }
          })
        }
      },
      toTrapLogDetail(args = {}) {
        const { id } = args;

        this.$toPage({
          name: "trapDetail",
          params: {
            id,
          },
        });
      },
      // 获取离线告警恢复的oid数据
      async getPerfRecoverValueList(args = {}) {
        const recoverValue = getArray(this.form.recoverValue);
        const { success, rows, message } = await getMetricsIfOffline({
          resourceClass: this.form.resourceClass,
        });

        let offlineRecoverValueList = [];

        if (success) {
          offlineRecoverValueList = recoverValue.map((recoverItem) => {
            recoverItem = { ...recoverItem };
            const findedIndicator = rows.find(
              (row) => row.name === recoverItem.indicator
            );

            if (findedIndicator) {
              recoverItem.indicatorLabel = findedIndicator.label;
            } else {
              recoverItem.indicatorLabel = recoverItem.indicator;
            }

            const findedIndicatorItem = findedIndicator?.items.find(
              (item) => item.name === recoverItem.indicatorItem
            );

            if (findedIndicatorItem) {
              recoverItem.indicatorItemLabel = findedIndicatorItem.label;
              recoverItem.dataType = findedIndicatorItem.dataType;
              recoverItem.dict = findedIndicatorItem.dict;
              recoverItem.unit = findedIndicatorItem.unit;
            } else {
              recoverItem.indicatorItemLabel = recoverItem.indicatorItem;
            }

            return recoverItem;
          });
        } else {
          this.$errorTip(message);
        }

        this.offlineRecoverValueList = offlineRecoverValueList;
      },
      getDisplayValue(args = {}) {
        const { row, column } = args;
        const { dataType, dict } = row;
        const originalValue = row[column.name];

        if (this.__isEmptyStrOrNull(originalValue)) {
          return originalValue;
        } else if (dataType === "enum") {
          return this.__translateByEnum(dict, originalValue);
        } else {
          const { unit, indicator, indicatorItem } = row;
          const params = {
            vm: this,
            unit,
            indicatorName: indicator,
            itemName: indicatorItem,
            value: originalValue,
          };

          return this.__formatUnit(params);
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
      openAddKbDialog() {
        this.$emit('openAddKbDialog')
      },
      openSearchKbDialog() {
        this.$emit('openSearchKbDialog')
      },
      async toPerformanceDetail() {
        if(!this.form.resourceLabel) {
          return
        }
        const formName = this.__getMetaForm(this.form.resourceClass, "RESOURCE", "performance");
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
      }
    }
  }
</script>
