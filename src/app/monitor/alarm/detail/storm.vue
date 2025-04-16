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
                    {{ data.row.value ? data.row.value : "" }}
                  </span>
                </template>
              </hite-static-table>
            </hite-form-item>
            <hite-form-item label="">
              <guess :alarm="form" :id="id"></guess>
            </hite-form-item>
          </main>
        </hite-collapse-item>

        <hite-collapse-item title="告警规则" name="3">
          <main class="content">
            <hite-row>
              <div class="net-storm-card clearfix">
                <span class="title">设备指标</span>
                <el-col :span="12" v-if="form.detectorExpression.cpuEnable">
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
                <el-col
                  :span="12"
                  v-if="form.detectorExpression.connectedEnable"
                >
                  <hite-form-item label="Ping状态">
                    <el-checkbox
                      style="margin-left: 6%"
                      :disabled="true"
                      v-model="form.detectorExpression.connectedEnable"
                    ></el-checkbox>
                  </hite-form-item>
                </el-col>
                <el-col :span="12" v-if="form.detectorExpression.inPktEnable">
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
                <el-col :span="12" v-if="form.detectorExpression.outPktEnable">
                  <hite-form-item
                    label="端口出广播包(pps)"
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
                <el-col
                  :span="12"
                  v-if="form.detectorExpression.inDiscardEnable"
                >
                  <hite-form-item
                    label="端口入丢包数(pps)"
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
                <el-col
                  :span="12"
                  v-if="form.detectorExpression.outDiscardEnable"
                >
                  <hite-form-item
                    label="端口出丢包数(pps)"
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

              <div
                class="net-storm-card clearfix"
                v-if="form.detectorExpression.collectorInPktEnable"
              >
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
                      style="width: 94%; float: right"
                      :disabled="true"
                      v-model="form.detectorExpression.collectorId"
                    ></samplingSelect>
                  </hite-form-item>
                </el-col>
              </div>

              <div class="net-storm-card clearfix">
                <span class="title">风暴触发设置</span>
                <el-col :span="12">
                  <hite-form-item label="风暴触发门限(%)" class="storm-detect">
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
          v-if="!hideMap.fishboneData"
          title="所有告警"
          name="4"
          class="fishbone-collapse-item"
        >
          <fishbone-chart
            :fishboneData="fishboneData"
            :showMore="showMore"
            :showEllipsis="showEllipsis"
          />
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
                    <span class="confirm-name">留言人：{{ item.account }}</span>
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
                    <span class="confirm-name">留言人：{{ item.account }}</span>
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
import metricsService from "@/api/monitor/metricsService.js";
import { isObject } from "@/utils/index.js";
import utils from "@/utils/utils.js";
import AlarmLabel from "@/app/components/alarm/label";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import FishboneChart from "@/app/monitor/alarm/detail/fishbone-chart.vue";
import guess from "./guess.vue";

import {
  ensureLineLeftPosition,
  initFishboneData,
} from "@/app/monitor/alarm/detail/common.js";

export default {
  components: {
    AlarmLabel,
    samplingSelect,
    FishboneChart,
    guess,
  },
  inject: ["formData"],
  props: {
    id: {
      type: [Number, String],
    },
    hideMap: {
      type: Object,
      default: () => {
        return {};
      },
    },
  },
  data() {
    return {
      stormAlarmTableConfig: {
        selectMode: false,
        height: 330,
        columns: [
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 120,
            sortable: false,
          },
          { name: "ip", label: "管理IP",  width: 150, type:"IP", widthFixed: true, sortable: false },
          { name: "portName", label: "端口名称", width: 120, sortable: false },
          { name: "indicator", label: "指标名称", width: 120, sortable: false },
          {
            name: "value",
            label: "监测值",
            type: "template",
            width: 300,
            widthFixed: true,
            sortable: false,
          },
        ],
        sort: {},
      },
      rules: {},
      delayOptions: [
        { value: 0, label: "0次" },
        { value: 1, label: "1次" },
        { value: 2, label: "2次" },
        { value: 3, label: "3次" },
      ],
      templateOptions: [],
      fishboneData: [],
      variableList: [],
      showMore: false,
      showEllipsis: false,
      isCollectionType: false,
      columns: [],
    };
  },
  computed: {
    form() {
      return this.formData();
    },
    stormAlarmTable() {
      const result = [];
      this.form.alarmValue.map((item) => {
        // console.log("🚀 ~ stormAlarmTable ~ Object.keys(item):", Object.keys(item), item.ip)
        for (let key of Object.keys(item)) {
          if (key === "connector") {
            const originData = {
              resourceLabel: item.resourceLabel || item.ip,
              ip: item.ip,
              portName: item.portName,
            };
            if (item[key]) {
              //connector: true
              if (item.cpuException) {
                if (!result.map((item) => item.ip).includes(item.ip)) {
                  result.push({
                    ...originData,
                    indicator: "CPU平均使用率",
                    portName: "--",
                    value: `${item.cpu ? item.cpu + "%" : "未响应"}`,
                  });
                }
              }
              if (item.inPktException) {
                result.push({
                  ...originData,
                  indicator: "最大入广播包",
                  value: `${item.inPkt ? item.inPkt + "pps" : "未响应"}`,
                });
              }
              if (item.outPktException) {
                result.push({
                  ...originData,
                  indicator: "最大出广播包",
                  value: `${item.outPkt ? item.outPkt + "pps" : "未响应"}`,
                });
              }
              if (item.outDiscardException) {
                result.push({
                  ...originData,
                  indicator: "端口出丢包数",
                  value: `${item.outDiscard ? item.outDiscard + "pps" : "未响应"}`,
                });
              }
              if (item.inDiscardException) {
                result.push({
                  ...originData,
                  indicator: "端口入丢包数",
                  value: `${item.inDiscard ? item.inDiscard + "pps" : "未响应"}`,
                });
              }
            } else {
              //connector: false
              if (!result.map((item) => item.ip).includes(item.ip)) {
                result.push({
                  ...originData,
                  portName: "--",
                  indicator: "通断状态",
                  value: "断开",
                });
              }
            }
          }
        }
      });

      return result;
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      const { showMore, showEllipsis } = initFishboneData(
        this.fishboneData,
        this.form
      );
      this.showMore = showMore;
      this.showEllipsis = showEllipsis;

      ensureLineLeftPosition(this.fishboneData);
      this.getNodeTemplateList();
    },
    getNodeTemplateList() {
      if (!this.form.detectorExpression.resourceClass) {
        this.templateOptions = [];
        return;
      }
      return moTemplateService
        .queryTemplateList({
          filters: [],
          pageNum: 1,
          pageSize: 100,
          resourceClass: this.form.detectorExpression.resourceClass,
        })
        .then((res) => {
          if (res.status == 200) {
            const templateList = res.data.rows;
            this.templateOptions = [];
            templateList &&
              templateList.length > 0 &&
              templateList.forEach((item) => {
                this.templateOptions.push({
                  label: item.label,
                  value: item.id,
                  isDefault: item.isDefault,
                });
              });
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
        });
    },
    formatterTime(time) {
      if (!time) {
        return "";
      }
      return utils.timestampToString(time, "YYYY-MM-dd HH:mm:ss");
    },
    downFile(fileCode) {
      fileService.download(fileCode);
    },
    openAddKbDialog() {
      this.$emit("openAddKbDialog");
    },
    openSearchKbDialog() {
      this.$emit("openSearchKbDialog");
    },
  },
};
</script>
