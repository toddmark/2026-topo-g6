<template>
  <div class="container syslog-setting-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button
          v-show="!ifDetailMode"
          @click="save"
          :disabled="!unsave && !ifAddMode"
          >保存</hite-button
        >
        <hite-button @click="testEvent">测试</hite-button>
        <hite-button
          v-if="ifDetailMode && !form.enable"
          key="edit"
          @click="goEdit"
          permission="monitor:netStorm:edit"
          >编辑</hite-button
        >
        <hite-button
          v-if="ifEditMode || ifDetailMode"
          @click="addNewRule"
          permission="monitor:netStorm:add"
          >新增</hite-button
        >
      </div>
      <section class="main-content storm-setting">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="140px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本设置" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警规则" prop="label">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        :readonly="ifDetailMode"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="规则状态">
                      <hite-switch
                        :disabled="ifDetailMode"
                        v-model="form.enable"
                      />
                      <span v-if="form.enable" class="green-column">启用</span>
                      <span v-else="form.enable" class="red-column">停用</span>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级">
                      <alarm-input
                        v-model="form.alarmLevel"
                        :disabled="ifDetailMode"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="监测频率(S)" prop="interval">
                      <el-input-number
                        controls-position="right"
                        :disabled="ifDetailMode"
                        v-model="form.interval"
                        :min="1"
                        :max="86400"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="24">
                    <hite-form-item label="描述">
                      <hite-input
                        :disabled="ifDetailMode"
                        v-model="form.description"
                        type="textarea"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="参数设置" name="2">
              <main class="content">
                <hite-row>
                  <div class="net-storm-card clearfix">
                    <span class="title">指标选择</span>
                    <hite-col :span="24">
                      <hite-form-item
                        label="设备指标"
                        class="el-form-item-with-ckb el-form-item-checkboxs"
                      >
                        <hite-checkbox
                          v-for="item in indicatorCheckList"
                          :label="item.label"
                          :key="item.key"
                          :disabled="ifDetailMode"
                          v-model="form[item.key]"
                        >
                          <span class="checkbox-label" :title="item.label">{{
                            item.label
                          }}</span>
                        </hite-checkbox>
                      </hite-form-item>
                    </hite-col>
                  </div>
                </hite-row>
                <hite-row v-show="ifShowResourceIndicator">
                  <div class="net-storm-card clearfix">
                    <span class="title">设备指标</span>
                    <hite-col v-show="form.cpuEnable" :span="12">
                      <hite-form-item
                        label="CPU平均使用率(%)"
                        class="el-form-item-with-ckb"
                      >
                        <!-- <el-checkbox
                          :disabled="ifDetailMode"
                          v-model="form.cpuEnable"
                        ></el-checkbox> -->
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="ifDetailMode"
                          v-model="form.cpu"
                          :min="0"
                          :max="100"
                        ></el-input-number>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-show="form.inPktEnable" :span="12">
                      <hite-form-item
                        label="端口入广播包(pps)"
                        class="el-form-item-with-ckb"
                      >
                        <!-- <el-checkbox
                          :disabled="ifDetailMode"
                          v-model="form.inPktEnable"
                        ></el-checkbox> -->
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="ifDetailMode"
                          v-model="form.inPkt"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-show="form.outPktEnable" :span="12">
                      <hite-form-item
                        label="端口出广播包(pps)"
                        class="el-form-item-with-ckb"
                      >
                        <!-- <el-checkbox
                          :disabled="ifDetailMode"
                          v-model="form.outPktEnable"
                        ></el-checkbox> -->
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="ifDetailMode"
                          v-model="form.outPkt"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-show="form.inDiscardEnable" :span="12">
                      <hite-form-item
                        label="端口入丢包数(pps)"
                        class="el-form-item-with-ckb"
                      >
                        <!-- <el-checkbox
                          :disabled="ifDetailMode"
                          v-model="form.inDiscardEnable"
                        ></el-checkbox> -->
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="ifDetailMode"
                          v-model="form.inDiscard"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </hite-col>
                    <hite-col v-show="form.outDiscardEnable" :span="12">
                      <hite-form-item
                        label="端口出丢包数(pps)"
                        class="el-form-item-with-ckb"
                      >
                        <!-- <el-checkbox
                          :disabled="ifDetailMode"
                          v-model="form.outDiscardEnable"
                        ></el-checkbox> -->
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="ifDetailMode"
                          v-model="form.outDiscard"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </hite-col>
                  </div>
                </hite-row>
                <hite-row>
                  <div class="net-storm-card clearfix">
                    <span class="title">采集器指标</span>
                    <hite-col v-show="form.collectorInPktEnable" :span="12">
                      <hite-form-item label="接收广播包(pps)">
                        <el-input-number
                          :disabled="ifDetailMode"
                          controls-position="right"
                          v-model="form.collectorInPkt"
                          :readonly="ifDetailMode"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="采集器">
                        <samplingSelect
                          @change="samplingSelectChange"
                          :disabled="ifDetailMode"
                          v-model="form.collectorId"
                        ></samplingSelect>
                      </hite-form-item>
                    </hite-col>
                  </div>
                </hite-row>
                <hite-row>
                  <div class="net-storm-card clearfix">
                    <span class="title">风暴触发设置</span>
                    <hite-col :span="12">
                      <hite-form-item
                        label="风暴触发门限(%)"
                        class="el-form-item-with-ckb"
                      >
                        <el-input-number
                          :disabled="ifDetailMode"
                          controls-position="right"
                          :min="1"
                          :max="100"
                          v-model="form.stormRate"
                        />
                      </hite-form-item>
                    </hite-col>
                  </div>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="资源设置" name="3">
              <main class="content">
                <!-- <hite-row
                  :style="`visibility: ${
                    device + port >= 0 ? 'visible' : 'hidden'
                  }`"
                >
                  <hite-col :span="12" class="total-text">
                    <span>{{ this.totalPoints }}</span>
                    <span>/</span>
                    <span>{{ this.summerPoints }}</span>
                  </hite-col>
                </hite-row> -->
                <hite-row>
                  <hite-col :span="24">
                    <div class="header-show">
                      <span class="detect-info">总计</span>
                      <span class="detect-info">设备: {{ this.device }}</span>
                      <span class="detect-info">端口: {{ this.port }}</span>
                      <span class="detect-info">VLAN: {{ this.vlan }}</span>
                    </div>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="监测点" class="storm-table-top">
                      <el-button
                        type="text"
                        @click="customPointDialog = true"
                        v-if="!ifDetailMode"
                        >增加</el-button
                      >
                      <el-button
                        @click="headerOperate('delete')"
                        type="text"
                        v-if="!ifDetailMode"
                        >删除</el-button
                      >
                      <el-button
                        @click="headerOperate('start')"
                        type="text"
                        v-if="!ifDetailMode"
                        >启用</el-button
                      >
                      <el-button
                        @click="headerOperate('stop')"
                        type="text"
                        v-if="!ifDetailMode"
                        >停用</el-button
                      >
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="24">
                    <hite-form-item label="">
                      <hite-static-table
                        ref="linksTableRef"
                        :config="linksTableConfig"
                        :value="linksTable"
                        :showOperation="!ifDetailMode"
                        @headerClick="headerClick"
                        @sortChange="sortChange"
                      >
                        <template v-slot:row="scope">
                          <span style="color: #52bc47" v-if="scope.row.enable"
                            >启用</span
                          >
                          <span style="color: #f84040" v-else="scope.row.enable"
                            >停用</span
                          >
                        </template>
                      </hite-static-table>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="通知方式" name="4">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item
                      label="通知方式名称"
                      prop="noticeMethodId"
                      key="noticeMethodId"
                    >
                      <hite-select
                        v-model="form.noticeMethodId"
                        :options="noticeMethodOptions"
                        placeholder="请选择"
                        :disabled="ifDetailMode"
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

      <hite-dialog
        title="测试"
        :visible.sync="testLoading"
        width="60%"
        @close="testLoading = false"
      >
        <div class="test-result" v-if="testResult">
          <div class="loading-container">
            <div class="loading-icon">
              <hite-lottie :options="lottieOptions" />
            </div>
            <div class="loading-text">测试中请稍后...</div>
          </div>
        </div>
        <div class="test-result" v-else>
          <hite-row :gutter="10">
            <hite-form label-position="right" label-width="140px">
              <hite-col :span="12">
                <hite-form-item label="总耗时(ms)">
                  <hite-input
                    style="padding: 0 5px"
                    :readonly="true"
                    v-model="testResultForm.interval"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="最大CPU使用率(%)">
                  <hite-col :span="4">
                    <hite-input :readonly="true" v-model="testResultForm.cpu" />
                  </hite-col>
                  <hite-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.cpuLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="最大进广播包(pps)">
                  <hite-col :span="4">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inPkt"
                    />
                  </hite-col>
                  <hite-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inPktLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="最大出广播包(pps)">
                  <hite-col :span="4">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outPkt"
                    />
                  </hite-col>
                  <hite-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outPktLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="最大进丢包数(pps)">
                  <hite-col :span="4">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inDiscard"
                    />
                  </hite-col>
                  <hite-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inDiscardLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="最大出丢包数(pps)">
                  <hite-col :span="4">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outDiscard"
                    />
                  </hite-col>
                  <hite-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outDiscardLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="采集器进广播包(pps)">
                  <hite-input
                    class="float-collect"
                    v-model="testResultForm.collectorServerInPkt"
                    readonly
                  />
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="采集器名称">
                  <hite-input
                    class="float-collect"
                    v-model="selectedLabel"
                    readonly
                  />
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="采集器IP">
                  <hite-input
                    class="float-collect"
                    v-model="testResultForm.collectorServerIp"
                    readonly
                  />
                </hite-form-item>
              </hite-col>

              <hite-col :span="24">
                <hite-form-item label="未连通设备">
                  <hite-static-table
                    :readonly="true"
                    :value="testResultForm.notConnectorInstance"
                    :config="testResultTable"
                  >
                    <template slot-scope="scope" slot="row">
                      <div v-if="scope.column.name == 'color'">
                        <hite-color-picker
                          v-model="scope.row.color"
                          show-alpha
                        ></hite-color-picker>
                      </div>
                    </template>
                  </hite-static-table>
                </hite-form-item>
              </hite-col>
            </hite-form>
          </hite-row>
        </div>
        <div slot="footer" class="dialog-footer">
          <hite-button @click="testLoading = false">取消</hite-button>
        </div>
      </hite-dialog>

      <!-- 监测点弹窗 -->
      <hite-dialog
        title="配置监测点"
        :visible.sync="customPointDialog"
        width="60%"
        @close="closeCustomPointDialog"
      >
        <div class="custom-point-content">
          <hite-form label-position="right" label-width="140px">
            <hite-form-item label="选择资源">
              <resource-picker
                class="switch-picker"
                :meta="`switch`"
                v-model="resourceObj.resourceId"
                @change="resourceChange"
              ></resource-picker>
            </hite-form-item>
            <hite-form-item label="选择端口" v-if="portsTable.length > 0">
              <hite-static-table
                ref="portsTable"
                :value="portsTable"
                :config="portsTableConfig"
              >
              </hite-static-table>
            </hite-form-item>
          </hite-form>
        </div>
        <div slot="footer" class="dialog-footer">
          <hite-button @click="closeCustomPointDialog">取消</hite-button>
          <hite-button @click="confirmCustomPoint">确定</hite-button>
        </div>
      </hite-dialog>

      <hite-beeper
        type="websocket"
        :topics="`storm_test_result`"
        @beep="listenWebsocket"
      ></hite-beeper>
    </section>
  </div>
</template>

<script>
import resourcePicker from "@/app/components/resource/picker/index.vue";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import stormService from "@/api/monitor/netStormSetting.js";
import { debounce } from "lodash";
import jsonData from "@/app/monitor/topology/g6Assets/loading.json";
import resourceService from "@/api/cmdb/resourceService";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import server from "@/api/server";
import AlarmInput from "@/app/components/alarm/input";
import { getIndicatorCheckList, resourceIndicatorKeys } from "./utils/config";

export default {
  name: "HportalNetStomAddOrEdit",
  components: {
    samplingSelect,
    resourcePicker,
    AlarmInput,
  },
  created() {
    if (this.ifEditMode || this.ifDetailMode) {
      this.form = {
        ...this.form,
        cpu: "",
        collectorInPkt: "",
        inPkt: "",
        outPkt: "",
        inDiscard: "",
        outDiscard: "",
      };
    }
    if (this.ifDetailMode) {
      this.linksTableConfig.selectMode = false;
    }
  },
  data() {
    return {
      spanArr1: [],
      spanArr2: [],
      pos1: 0,
      pos2: 0,
      lottieOptions: {
        jsonData,
      },
      form: {
        id: null,
        noticeMethodId: null,
        label: "",
        alarmLevel: 5,
        interval: 5,
        collectorId: null,
        collectorInPkt: "1500",
        inPkt: "1500",
        inPktEnable: true,
        outPkt: "1500",
        outPktEnable: true,
        inDiscard: "1000",
        inDiscardEnable: true,
        outDiscard: "1000",
        outDiscardEnable: true,
        cpu: "85",
        cpuEnable: true,
        connectedEnable: true,
        stormNodeConfigList: [],
        collectorCount: 0,
        stormRate: 30,
        enable: true,
      },
      testResultForm: {},
      linksTable: [],
      switchAll: false,
      testLoading: false,
      testResult: false,
      testResultTable: {
        selectMode: "single",
        columns: [
          {
            name: "label",
            label: "资源名称",
            width: 40,
            type: "input",
            sortable: false,
          },
          {
            name: "ip",
            label: "IP",
            width: 40,
            type: "input",
            sortable: false,
          },
        ],
      },
      testBeeperResult: "",
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        interval: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      customPointDialog: false,
      resourceObj: {},
      portsTable: [],
      portsTableConfig: {
        height: 400,
        selectMode: "multi",
        columns: [
          {
            name: "name",
            label: "端口名称",
            width: 40,
            type: "text",
            sortable: false,
          },
          {
            name: "index",
            label: "端口索引",
            width: 40,
            type: "index",
            sortable: false,
          },
          {
            name: "type",
            label: "端口类型",
            width: 40,
            type: "text",
            sortable: false,
          },
          {
            name: "vlan",
            label: "Vlan",
            width: 40,
            type: "text",
            sortable: false,
          },
        ],
      },
      linksTableConfig: {
        selectMode: "multi",
        columns: [
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 140,
            widthFixed: true,
          },
          {
            name: "resourceIp",
            label: "管理IP",
            width: 140,
            widthFixed: true,
          },
          {
            name: "linkLabel",
            label: "物理链路",
            width: 240,
          },
          {
            name: "portLabel",
            label: "端口",
            sortable: false,
          },
          {
            name: "portVlan",
            label: "Vlan",
            sortable: false,
          },
          {
            name: "enable",
            label: "状态",
            width: 100,
            widthFixed: true,
            sortable: false,
            type: "template",
          },
        ],
        operation: {
          width: 80,
          actions: [
            {
              label: "启用",
              icon: "start",
              act: this.changeSwitchSingle,
              hide: true,
              validate: (row, index) => {
                return row.enable == false;
              },
            },
            {
              label: "停用",
              icon: "stop",
              act: this.changeSwitchSingle,
              hide: true,
              validate: (row, index) => {
                return row.enable == true;
              },
            },
            {
              label: "删除",
              icon: "delete",
              act: this.deleteLinkTableItem,
              validate: (row, index) => {
                return row.flag !== "0";
              },
            },
          ],
        },
        spanMethod: ({ row, column, rowIndex, columnIndex }) => {
          if (this.linkLabelSort) {
            return {
              rowspan: 1,
              colspan: 1,
            };
          }
          if (columnIndex === 1) {
            const _row = this.spanArr1[rowIndex];
            const _col = _row > 0 ? 1 : 0;
            return {
              rowspan: _row,
              colspan: _col,
            };
          }
          if (columnIndex === 2) {
            const _row = this.spanArr2[rowIndex];
            const _col = _row > 0 ? 1 : 0;
            return {
              rowspan: _row,
              colspan: _col,
            };
          }
        },
      },
      noticeMethodOptions: [],
      selectedLabel: "系统默认采集器",
      linkLabelSort: false,
      indicatorCheckList: getIndicatorCheckList(),
    };
  },

  computed: {
    device() {
      const enableDevice = this.linksTable.filter((item) => item.enable);
      const trueDevice = Array.from(
        new Set(enableDevice.map((item) => item.resourceId))
      );
      return trueDevice.length;
    },
    port() {
      const enableDevice = this.linksTable.filter(
        (item) => item.enable && item.portLabel
      );
      return enableDevice.length;
    },
    vlan() {
      const enableDevice = this.linksTable.filter(
        (item) => item.enable && item.portVlan
      );

      let allVlan = [];
      enableDevice.forEach((item) => {
        if (item.portVlan.includes(",")) {
          allVlan = allVlan.concat(item.portVlan.split(","));
        } else {
          allVlan.push(item.portVlan);
        }
      });

      return new Set(allVlan).size;
    },
    summerPoints() {
      const {
        inPktEnable,
        outPktEnable,
        inDiscardEnable,
        outDiscardEnable,
        cpuEnable,
        connectedEnable,
      } = this.form;
      return (
        this.device * (cpuEnable + connectedEnable) +
        this.port *
          (inPktEnable + outPktEnable + inDiscardEnable + outDiscardEnable) +
        0
      );
    },
    totalPoints() {
      return Math.ceil((this.form.stormRate / 100) * this.summerPoints);
    },
    // 是否是新增模式
    ifAddMode() {
      return this.$route.name.includes("Add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.$route.name.includes("Edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.$route.name.includes("Preview");
    },
    ifShowResourceIndicator() {
      return resourceIndicatorKeys.some((key) => Boolean(this.form[key]));
    },
  },

  watch: {
    "form.label": {
      handler: debounce(function (val) {
        if (!this.form.id) {
          return;
        }
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
    // "$route.params": {
    //   handler: function (search) {
    //     if(search.resourceId) {
    //       this.getNodeInfoByRoute();
    //     }
    //   },
    //   deep: true,
    //   immediate: true,
    // },
  },

  mounted() {
    const { resourceId } = this.$route.params;

    if (resourceId) {
      this.form.label = "拓扑快捷创建";
      stormService
        .getNodeInfo({ linkIds: [], resourceIds: resourceId })
        .then((res) => {
          const nodeData = res.data;
          if (nodeData) {
            this.renderLinkTable(nodeData, true);
          }
        });
    } else {
      this.getDetail().then(() => {
        this.$nextTick(() => {
          this.ifEditMode && this.$watchPropsChange(["form", "linksTable"]);
        });
      });
    }

    this.queryNoticeMethodOptions();
  },

  methods: {
    getSpanArr(data) {
      for (let i = 0; i < data.length; i++) {
        // 第一列
        if (i === 0) {
          this.spanArr1.push(1);
          this.pos1 = 0;
        } else {
          // 判断当前元素与上一个元素是否相同
          if (data[i].resourceIp === data[i - 1].resourceIp) {
            this.spanArr1[this.pos1] += 1;
            this.spanArr1.push(0);
          } else {
            this.spanArr1.push(1);
            this.pos1 = i;
          }
        }
      }
      for (let i = 0; i < data.length; i++) {
        // 第二列
        if (i === 0) {
          this.spanArr2.push(1);
          this.pos2 = 0;
        } else {
          // 判断当前元素与上一个元素是否相同
          if (data[i].resourceIp === data[i - 1].resourceIp) {
            this.spanArr2[this.pos2] += 1;
            this.spanArr2.push(0);
          } else {
            this.spanArr2.push(1);
            this.pos2 = i;
          }
        }
      }
      // console.log("span", this.spanArr1, this.spanArr2, this.linksTable);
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
          let systemNoticeMethod = null;

          this.noticeMethodOptions = res.data.rows.map((item) => {
            if (item.flag === "0") {
              systemNoticeMethod = item;
            }

            return {
              label: item.label,
              value: item.id,
            };
          });

          if (this.ifAddMode && systemNoticeMethod) {
            this.form.noticeMethodId = systemNoticeMethod.id;
          }
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getDetail() {
      return new Promise((resolve, reject) => {
        stormService
          .getNodeInfo({ linkIds: [], resourceIds: [] })
          .then((res) => {
            const nodeData = res.data;
            const nodeDataTableIds = res.data.map(
              (item) => item.linkId + "-" + item.portIndex
            );
            const id = this.$route.params.id;
            if (id) {
              stormService.getInfo(id).then((res) => {
                if (res.status === 200) {
                  this.form = res.data;
                  const newLinkTable = res.data.stormNodeConfigList;
                  const savedId = res.data.stormNodeConfigList.map(
                    (item) => item.linkId + "-" + item.portIndex
                  );

                  const effectLinkTable = newLinkTable.filter((item, index) => {
                    const existId = item.linkId + "-" + item.portIndex;
                    if (nodeDataTableIds.includes(existId)) {
                      // 保存的数据已采集中，啥也不做
                      return true;
                    } else {
                      // 未采集，要删除
                      return false;
                    }
                  });

                  nodeData.forEach((item) => {
                    const existId = item.linkId + "-" + item.portIndex;
                    if (savedId.includes(existId)) {
                      // 采集的数据都已经保存，啥也不做
                    } else {
                      // 新设备，要加入
                      effectLinkTable.push({
                        ...item,
                      });
                    }
                  });

                  this.renderLinkTable(effectLinkTable);
                  resolve();
                } else {
                  reject();
                  this.$errorTip(res.message);
                }
              });
            } else {
              if (nodeData) {
                this.renderLinkTable(nodeData, true);
              }
            }
          });
      });
    },

    goEdit() {
      this.$toPage(
        {
          name: "stormSettingEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },

    renderLinkTable(data, init = false) {
      // console.log("🚀 ~ renderLinkTable ~ data:", data)
      this.clearSpan();
      this.linksTable = data.map((item) => {
        return {
          ...item,
          enable: init ? init : item.enable,
          flag: item.flag || "0", // 0 非自定义
          tableId: `${item.resourceId}-${item.portIndex}`,
        };
      });
      this.getSpanArr(this.linksTable);
    },

    goback() {
      if (this.unsave) {
        this.$hiteConfirm("有数据未保存，要返回吗?", "提示", {
          confirmButtonText: "继续",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.$backPage({ to: { name: "stormSetting" }, close: true });
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      } else {
        this.$backPage({ to: { name: "stormSetting" }, close: true });
      }
    },

    save() {
      const saveCallBack = (res) => {
        if (res.status === 200) {
          this.$message({
            message: "保存成功",
            type: "success",
          });
          this.getDetail().then(() => {
            this.$nextTick(() => {
              this.unsave = false;
            });
          });
          if (res.data) {
            if (!this.form.id) {
              this.$toPage(
                {
                  name: "stormSettingEdit",
                  params: {
                    id: res.data.id,
                  },
                },
                true
              );
            }
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      };

      this.form.collectorCount = this.device + this.port;
      this.form.stormNodeConfigList = this.linksTable;
      this.form.deviceCount = this.device;
      this.form.portCount = this.port;
      this.form.vlanCount = this.vlan;

      // return;

      this.$refs.form.validate((valid) => {
        if (valid) {
          const form = { ...this.form };

          if (form.noticeMethodId === "") {
            form.noticeMethodId = null;
          }

          if (form.id) {
            stormService.edit(form).then((res) => {
              saveCallBack(res);
            });
          } else {
            stormService.create(form).then((res) => {
              saveCallBack(res);
            });
          }
        }
      });
    },

    testEvent() {
      this.testLoading = true;
      this.testResult = true;
      this.testBeeperResult = Date.now();

      const newForm = {
        ...this.form,
        topic: "storm_test_result",
        stormNodeConfigList: this.linksTable,
      };

      stormService.test(newForm).then((res) => {
        if (res.status === 200) {
          // this.testBeeperResult = res.data;
        } else {
          this.testLoading = false;
          this.$errorTip(res.message);
        }
      });
    },

    // recombineLinksTable(data, serverConfigList) {
    //   const result = [];
    //   data.forEach((item, index) => {
    //     const {
    //       linkId,
    //       linkLabel,
    //       fromPortId,
    //       toPortId,
    //       fromResourceLabel,
    //       toResourceLabel,
    //       fromPortName,
    //       toPortName,
    //       fromPortVlan,
    //       toPortVlan,
    //       fromResourceId,
    //       toResourceId,
    //       fromPortIndex,
    //       toPortIndex,
    //     } = item;
    //     let tempFromObj = {
    //       linkId,
    //       linkLabel,
    //       resource: fromResourceLabel,
    //       resourceId: fromResourceId,
    //       port: fromPortName,
    //       vlan: fromPortVlan,
    //       type: "from",
    //       // index: fromPortIndex,
    //     };
    //     let tempToObj = {
    //       linkId,
    //       linkLabel,
    //       resource: toResourceLabel,
    //       resourceId: toResourceId,
    //       port: toPortName,
    //       vlan: toPortVlan,
    //       type: "to",
    //       // index: toPortIndex,
    //     };
    //     if (fromResourceId) {
    //       tempFromObj.enable = false;
    //       result.push(tempFromObj);
    //     }
    //     if (toResourceId) {
    //       tempToObj.enable = false;
    //       result.push(tempToObj);
    //     }
    //   });

    //   const currentListResource = result.map(
    //     (item) => `${item.resourceId}-${item.index}`
    //   );

    //   if (serverConfigList?.length > 0) {
    //     serverConfigList.forEach((item) => {
    //       if (item.portIndex) {
    //         const tempObj = {
    //           linkId: item.resourceInstance.id,
    //           linkLabel: "",
    //           resource: item.resourceInstance.label,
    //           resourceId: item.resourceInstance.id,
    //           port: item.portInstance.name,
    //           vlan: item.portInstance.vlan,
    //           type: "from",
    //           index: item.portInstance.index,
    //           enable: true,
    //         };
    //         const existIndex = `${tempObj.resourceId}-${tempObj.index}`;
    //         if (currentListResource.includes(existIndex)) {
    //           const findResultOne = result.filter(
    //             (item) => `${item.resourceId}-${item.index}` === existIndex
    //           );
    //           findResultOne[0].enable = true;
    //         } else {
    //           result.push(tempObj);
    //         }
    //       }
    //     });
    //   }

    //   this.linksTable = result;
    // },

    recombineStormNodeConfigList(val) {
      const tempObj = {};
      this.linksTable.forEach((item) => {
        const addKey = `${item.resourceId}-${item.index}`;
        if (!tempObj[addKey]) {
          tempObj[addKey] = {
            resourceId: item.resourceId,
            portIndex: null || item.index,
            fromEnable: false,
            toEnable: false,
          };
        }
        if (item.type === "from") {
          tempObj[addKey].fromEnable = val;
        } else {
          tempObj[addKey].toEnable = val;
        }
        item.enable = val;
      });

      const newList = Object.entries(tempObj).map((item) => {
        return item[1];
      });
      this.form.stormNodeConfigList = newList;
    },

    changeSwitchAll(val) {
      this.linksTable = this.linksTable.map((item) => {
        item.enable = val;
        return item;
      });
      // this.recombineStormNodeConfigList(val);
    },

    changeSwitchSingle(row) {
      row.enable = !row.enable;
    },

    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      // return {
      //   rowspan: 1,
      //   colspan: 1,
      // };

      if (columnIndex === 0) {
        if (!row.linkId) {
          return {
            rowspan: 1,
            colspan: 1,
          };
        }
        if (rowIndex % 2 === 0) {
          return {
            rowspan: 2,
            colspan: 1,
          };
        } else {
          return {
            rowspan: 0,
            colspan: 1,
          };
        }
      }
    },

    listenWebsocket(val) {
      this.testBeeperResult = "";
      if (val.storm_test_result.length > 0) {
        this.testResultForm = JSON.parse(val.storm_test_result[0]);
        this.testResult = false;
        this.$message({
          message: "操作成功" || res.message,
          type: "success",
        });
      }
    },

    resourceChange(id, val) {
      // console.log("🚀 ~ resourceChange ~ val:", val.id);
      this.resourceObj = val;
      const { resourceId } = val;
      this.portsTable = [];
      if (id) {
        resourceService.getResourceById(id, "ports").then((res) => {
          const existPorts = this.linksTable.map(
            (item) => `${item.resourceId}-${item.index}`
          );
          const resPorts = res.data.ports;
          for (let i = 0; i < resPorts.length; i++) {
            const checkID = `${resourceId}-${resPorts[i].index}`;
            if (!existPorts.includes(checkID)) {
              this.portsTable.push(resPorts[i]);
            } else {
              // console.info('已去除', checkID);
            }
          }
        });
      }

      // stormService
      //   .getNodeInfo({ linkIds: [], resourceIds: [val.id] })
      //   .then((res) => {
      //     console.log("res", res);
      //   });
    },

    confirmCustomPoint() {
      const needConcat = [];
      if (!this.$refs.portsTable) {
        this.$errorTip("请选择资源");
        return;
      }
      const selection = this.$refs.portsTable.getSelection();
      if (selection.length === 0) {
        this.$errorTip("请选择端口");
        return;
      }

      const currentLinksId = this.linksTable.map((item) => item.tableId);
      this.customPointDialog = false;

      selection.forEach((item) => {
        const selectedId = `${this.resourceObj.id}-${item.index}`;
        if (!currentLinksId.includes(selectedId)) {
          needConcat.push({
            tableId: selectedId,
            portVlan: item.vlan,
            portLabel: item.name,
            portIndex: item.index,
            resourceLabel: this.resourceObj.label,
            resourceId: this.resourceObj.id,
            resourceName: this.resourceObj.name,
            resourceClass: this.resourceObj.metaClass,
            resourceIp: this.resourceObj.ip,
            enable: true,
            flag: "1",
          });
        }
      });

      this.spanArr1.push(needConcat.length);
      this.spanArr2.push(needConcat.length);
      this.linksTable = this.linksTable.concat(needConcat);
      this.switchAll = false;
      this.portsTable = [];
      this.sortChange({ column: "resourceIp", order: "asc" });
    },

    addNewRule() {
      this.$toPage({
        name: "stormSettingAdd",
      });
    },

    headerOperate(type) {
      // const selection = this.linkTableSelection;
      const selection = this.$refs.linksTableRef.getSelection();
      // console.log("🚀 ~ headerOperate ~ selection:", selection);
      switch (type) {
        case "delete":
          // if (selection.some((item) => item.flag === "0")) {
          //   this.$message.warning("存在不能删除的类型！");
          //   return;
          // }
          const deleteIds = selection
            .filter((item) => item.flag === "1")
            .map((item) => item.tableId);
          if (deleteIds.length > 0) {
            this.$message.success(`成功删除${deleteIds.length}条`);
          } else {
            this.$message.warning("预置节点不可删除");
          }
          this.linksTable = this.linksTable.filter(
            (item) => !deleteIds.includes(item.tableId)
          );
          break;
        case "start":
          selection.forEach((item) => {
            item.enable = true;
          });
          break;
        case "stop":
          selection.forEach((item) => {
            item.enable = false;
          });
          break;
      }
    },

    deleteLinkTableItem(item) {
      const { tableId, flag } = item;
      if (flag === "0") {
        this.$message.warning("预置节点不可删除");
        return;
      }
      this.linksTable = this.linksTable.filter(
        (item) => item.tableId !== tableId
      );
    },
    clearSpan() {
      this.spanArr1 = [];
      this.spanArr2 = [];
      this.pos1 = 0;
      this.pos2 = 0;
    },
    headerClick(column, index) {
      // this.renderLinkTable(this.linksTable);
      let order = column.order === "descending" ? "ascending" : "descending";
      this.$refs["linksTableRef"].sort = { prop: column.property, order };
      console.log(this.$refs["linksTableRef"].sort);
    },

    sortChange(a) {
      this.linkLabelSort = a.column === "linkLabel";
      this.linksTable.sort((a, b) => {
        const num1 = Number(
          a.resourceIp
            .split(".")
            .map((num) => `000${num}`.slice(-3))
            .join("")
        );
        const num2 = Number(
          b.resourceIp
            .split(".")
            .map((num) => `000${num}`.slice(-3))
            .join("")
        );
        return num1 - num2;
      });

      this.renderLinkTable(this.linksTable);
    },

    getNodeInfoByRoute() {
      const { id, resourceId } = this.$route.params;
      stormService
        .getNodeInfo({ linkIds: [], resourceIds: resourceId })
        .then((res) => {
          const nodeData = res.data;
          if (nodeData) {
            this.renderLinkTable(nodeData, true);
          }
        });
    },

    samplingSelectChange(id, item) {
      if (item) {
        this.selectedLabel = item.label;
      }
    },

    closeCustomPointDialog() {
      this.customPointDialog = false;
      this.portsTable = [];
    },
  },
};
</script>

<style lang="scss" scoped>
.container .main-collapse-wrapper .main-content {
  .w95 {
    width: 94%;
  }
}
.storm-setting {
  ::v-deep .el-input-number__increase,
  ::v-deep .el-input-number__decrease {
    border: none;
    line-height: 30px;
  }
}

.detect-info {
  color: var(--basic-font-color);
  margin-right: 15px;
}
.loading-icon {
  margin: 0 auto;
  width: 100px;
}
.loading-text {
  text-align: center;
  color: var(--basic-font-color);
}
.test-result {
  padding: 20px;
}
.storm-table-top {
  ::v-deep {
    .el-form-item__content {
      border: 1px solid var(--header-row-class-name-border-color);
      border-bottom: none;
      position: relative;
      top: 5px;
      padding-left: 15px;
      padding-top: 2px;
      height: 36px;
      line-height: 32px;
    }
    .el-form-item__label {
      position: relative;
      top: 5px;
      height: 36px;
      line-height: 36px;
    }
  }
}
.total-text {
  position: relative;
  top: 4px;
}

::v-deep {
  .el-form-item-with-ckb {
    .el-form-item__content {
      display: flex;
      .el-checkbox {
        margin-right: 4px;
        display: flex;
        align-items: center;
      }
      .el-input-number {
        width: 100% !important;
      }
    }
  }
  .el-form-item-checkboxs {
    .el-form-item__content {
      height: 32px;
    }
  }
}
.custom-point {
  position: absolute;
  right: 50px;
  top: 10px;
}
.switch-picker {
  margin-bottom: 10px;
  width: 200px;
}
.custom-point-content {
  padding: 10px;
}
.alarmlevel-label {
  display: inline-block;
  width: 50px;
  height: 24px;
  text-align: center;
  line-height: 24px;
  border-radius: 4px;
}
.net-storm-card {
  position: relative;
  margin-bottom: 20px;
  padding-top: 20px;
  padding-bottom: 10px;
  padding-left: 10px;
  border: 1px solid var(--basic-border-color);
  border-radius: 4px;
  .title {
    position: absolute;
    top: -12px;
    left: 12px;
    background-color: var(--basic-bg-color);
  }
}
.linktable-operate {
  p {
    text-align: center;
  }
  .option {
    color: var(--basic-font-color);
  }
}
.linktable-header-operate {
  color: var(--basic-font-color);
}
.header-show {
  display: inline-block;
  margin-left: 15px;
}
.operate-btn {
  cursor: pointer;
  margin-right: 5px;
  &.disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}
.float-collect {
  width: 97%;
  float: right;
  margin-right: 5px;
}
</style>
