<template>
  <div class="container syslog-setting-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button
          v-show="!ifDetailMode"
          @click="save"
          :disabled="!unsave && ifEditMode"
          >保存</hite-button
        >
        <hite-button @click="testEvent">测试</hite-button>
        <hite-button v-if="ifEditMode" @click="addNewRule">新增</hite-button>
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
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="规则名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        :readonly="ifDetailMode"
                      ></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="告警等级">
                      <hite-radio-group
                        v-model="form.alarmLevel"
                        :disabled="ifDetailMode"
                      >
                        <hite-radio
                          v-for="item in Object.keys(AlarmLevel).reverse()"
                          :key="AlarmLevel[item].name"
                          :label="Number(item)"
                        >
                          <span
                            class="alarmlevel-label"
                            :style="`background-color: ${AlarmLevel[item].color};`"
                            >{{ AlarmLevel[item].label }}
                          </span>
                        </hite-radio>
                      </hite-radio-group>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="监测频率(秒)">
                      <el-input-number
                        controls-position="right"
                        :disabled="ifDetailMode"
                        v-model="form.interval"
                        :min="0"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="规则状态">
                      <hite-switch
                        :disabled="ifDetailMode"
                        v-model="form.enable"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="24">
                    <hite-form-item label="描述">
                      <hite-input
                        :disabled="ifDetailMode"
                        v-model="form.description"
                        type="textarea"
                      />
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="参数设置" name="2">
              <main class="content">
                <el-row>
                  <div class="net-storm-card clearfix">
                    <span class="title">采集器指标</span>
                    <el-col :span="12">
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
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="采集器">
                        <samplingSelect
                          :disabled="ifDetailMode"
                          v-model="form.collectorId"
                        ></samplingSelect>
                      </hite-form-item>
                    </el-col>
                  </div>

                  <div class="net-storm-card clearfix">
                    <span class="title">设备指标</span>
                    <el-col :span="12">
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
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="运行状态">
                        <el-checkbox
                          :disabled="ifDetailMode"
                          v-model="form.connectedEnable"
                        ></el-checkbox>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item
                        label="端口接收广播包(pps)"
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
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item
                        label="端口发送广播包(pps)"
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
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item
                        label="端口接受丢包数(pps)"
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
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item
                        label="端口发送丢包数(pps)"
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
                          controls-position="right"
                          :min="0"
                          :max="100"
                          v-model="form.stormRate"
                        />
                      </hite-form-item>
                    </el-col>
                  </div>
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="资源设置" name="3">
              <main class="content">
                <!-- <el-row
                  :style="`visibility: ${
                    device + port >= 0 ? 'visible' : 'hidden'
                  }`"
                >
                  <el-col :span="12" class="total-text">
                    <span>{{ this.totalPoints }}</span>
                    <span>/</span>
                    <span>{{ this.summerPoints }}</span>
                  </el-col>
                </el-row> -->
                <el-row>
                  <el-col :span="24">
                    <hite-form-item label="监测点" class="storm-table-top">
                      <el-button type="text" @click="customPointDialog = true"
                        >增加</el-button
                      >
                      <el-button @click="headerOperate('delete')" type="text"
                        >删除</el-button
                      >
                      <el-button @click="headerOperate('start')" type="text"
                        >启用</el-button
                      >
                      <el-button @click="headerOperate('stop')" type="text"
                        >停用</el-button
                      >
                      <div class="header-show">
                        <span class="detect-info">设备: {{ this.device }}</span>
                        <span class="detect-info">端口: {{ this.port }}</span>
                        <span class="detect-info">VLAN: {{ this.vlan }}</span>
                      </div>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="24">
                    <hite-form-item label="">
                      <div class="static-table-container">
                        <el-table
                          ref="linksTable"
                          class="static-table-wrapper"
                          :data="linksTable"
                          style="width: 100%"
                          header-row-class-name="headerRowClassName"
                          row-class-name="rowClassName"
                          cell-class-name="cellClassName"
                          :span-method="objectSpanMethod"
                          @selection-change="linksTableSelect"
                          border
                        >
                          <el-table-column type="selection"> </el-table-column>
                          <el-table-column
                            prop="resourceLabel"
                            label="资源名称"
                            width="240"
                            sortable
                          >
                          </el-table-column>
                          <el-table-column
                            prop="resourceIp"
                            label="管理IP"
                            width="140"
                            sortable
                          >
                          </el-table-column>
                          <el-table-column prop="linkLabel" label="物理链路">
                          </el-table-column>
                          <el-table-column
                            prop="portVlan"
                            label="Vlan"
                            width="100"
                          >
                          </el-table-column>
                          <el-table-column
                            prop="portLabel"
                            label="端口"
                            width="200"
                          >
                          </el-table-column>
                          <el-table-column
                            prop="enable"
                            label="状态"
                            width="100"
                          >
                            <template slot-scope="scope">
                              <span
                                style="color: #52bc47"
                                v-if="scope.row.enable"
                                >启用</span
                              >
                              <span
                                style="color: #f84040"
                                v-else="scope.row.enable"
                                >停用</span
                              >
                            </template>
                          </el-table-column>
                          <el-table-column label="操作" width="110">
                            <template slot-scope="scope">
                              <!-- <hite-switch
                                v-model="scope.row.enable"
                                active-text="启用"
                                inactive-text="停用"
                              /> -->
                              <svg-icon
                                v-if="!scope.row.enable"
                                class="operate-btn"
                                title="启用"
                                icon-class="start"
                                style="width: 16px; height: 16px"
                                @click="changeSwitchSingle(true, scope.row)"
                              />
                              <svg-icon
                                v-else
                                class="operate-btn"
                                title="停用"
                                icon-class="stop"
                                style="width: 16px; height: 16px"
                                @click="changeSwitchSingle(false, scope.row)"
                              />
                              <svg-icon
                                :class="`operate-btn ${
                                  scope.row.flag === '0' ? 'disabled' : ''
                                }`"
                                title="删除"
                                icon-class="delete"
                                style="width: 16px; height: 16px"
                                @click="deleteLinkTableItem(scope.row)"
                              />
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </hite-form-item>
                  </el-col>
                </el-row>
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
          <el-row>
            <hite-form label-position="right" label-width="120px">
              <el-col :span="10">
                <hite-form-item label="总耗时(ms)">
                  <hite-input
                    :readonly="true"
                    v-model="testResultForm.interval"
                  />
                </hite-form-item>
              </el-col>
              <el-col :span="14">
                <hite-form-item label="最大CPU使用率(%)">
                  <el-col :span="4">
                    <hite-input :readonly="true" v-model="testResultForm.cpu" />
                  </el-col>
                  <el-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.cpuLabel"
                    />
                  </el-col>
                </hite-form-item>
              </el-col>

              <el-col :span="10">
                <hite-form-item label="最大进广播包(pps)">
                  <el-col :span="4">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inPkt"
                    />
                  </el-col>
                  <el-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inPktLabel"
                    />
                  </el-col>
                </hite-form-item>
              </el-col>

              <el-col :span="14">
                <hite-form-item label="最大出广播包(pps)">
                  <el-col :span="4">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outPkt"
                    />
                  </el-col>
                  <el-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outPktLabel"
                    />
                  </el-col>
                </hite-form-item>
              </el-col>

              <el-col :span="10">
                <hite-form-item label="最大进丢包数(pps)">
                  <el-col :span="4">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inDiscard"
                    />
                  </el-col>
                  <el-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inDiscardLabel"
                    />
                  </el-col>
                </hite-form-item>
              </el-col>

              <el-col :span="14">
                <hite-form-item label="最大出丢包数(pps)">
                  <el-col :span="4">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outDiscard"
                    />
                  </el-col>
                  <el-col :span="20">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outDiscardLabel"
                    />
                  </el-col>
                </hite-form-item>
              </el-col>

              <el-col :span="24">
                <hite-form-item label="未连通设备">
                  <hite-static-table
                    :readonly="true"
                    :value="testResultForm.notConnectorInstance"
                    :config="testResultTable"
                  >
                    <template slot-scope="scope" slot="row">
                      <div v-if="scope.column.name == 'color'">
                        <el-color-picker
                          v-model="scope.row.color"
                          show-alpha
                        ></el-color-picker>
                      </div>
                    </template>
                  </hite-static-table>
                </hite-form-item>
              </el-col>
            </hite-form>
          </el-row>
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
        @close="customPointDialog = false"
      >
        <div class="custom-point-content">
          <resource-picker
            class="switch-picker"
            :meta="`switch`"
            v-model="resourceObj.resourceId"
            @change="resourceChange"
          ></resource-picker>

          <hite-static-table
            ref="portsTable"
            :value="portsTable"
            :config="portsTableConfig"
          >
          </hite-static-table>
        </div>
        <div slot="footer" class="dialog-footer">
          <hite-button @click="customPointDialog = false">取消</hite-button>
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
import server from "@/api/server";
import { AlarmLevel } from "../../topology/g6Assets/utils";

export default {
  name: "HportalNetStomAddOrEdit",
  components: {
    samplingSelect,
    resourcePicker,
  },
  created() {},
  data() {
    return {
      AlarmLevel,
      lottieOptions: {
        jsonData,
      },
      form: {
        id: null,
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
        enable: "",
      },
      testResultForm: {},
      linksTable: [],
      linkTableSelection: [],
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
      },
      customPointDialog: false,
      resourceObj: {},
      portsTable: [],
      portsTableConfig: {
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
  },

  mounted() {
    const { id, resourceId } = this.$route.params;

    if (resourceId) {
      this.form.label = "拓扑快捷创建";
      stormService
        .getNodeInfo({ linkIds: [], resourceIds: resourceId })
        .then((res) => {
          const nodeData = res.data;
          if (nodeData) {
            this.renderLinkTable(nodeData);
          }
        });
    } else {
      this.getDetail().then(() => {
        this.$nextTick(() => {
          this.ifEditMode && this.$watchPropsChange(["form", "linksTable"]);
        });
      });
    }
  },

  methods: {
    getDetail() {
      return new Promise((resolve, reject) => {
        stormService
          .getNodeInfo({ linkIds: [], resourceIds: [] })
          .then((res) => {
            const nodeData = res.data;
            if (nodeData) {
              this.renderLinkTable(nodeData);
              const id = this.$route.params.id;
              if (id) {
                stormService.getInfo(id).then((res) => {
                  if (res.status === 200) {
                    this.form = res.data;
                    this.updateLinkTable(res.data.stormNodeConfigList);
                    resolve();
                  } else {
                    reject();
                    this.$errorTip(res.message);
                  }
                });
              } else {
                reject();
              }
            }
          });
      });
    },

    renderLinkTable(data) {
      // console.log("🚀 ~ renderLinkTable ~ data:", data)
      this.linksTable = data.map((item) => {
        return {
          ...item,
          enable: false,
          flag: "0", // 0 非自定义
          id: `${item.resourceId}-${item.portIndex}`,
        };
      });
    },

    updateLinkTable(data) {
      this.linksTable = data;
    },

    goback() {
      if (this.unsave) {
        this.$confirm("有数据未保存，要返回吗?", "提示", {
          confirmButtonText: "继续",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.$toPage(
              {
                name: "stormSetting",
              },
              true
            );
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      } else {
        this.$toPage(
          {
            name: "stormSetting",
          },
          true
        );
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
          if (this.form.id) {
            stormService.edit(this.form).then((res) => {
              saveCallBack(res);
            });
          } else {
            stormService.create(this.form).then((res) => {
              saveCallBack(res);
            });
          }
        }
      });
    },

    testEvent() {
      this.testLoading = true;
      this.testResult = true;
      this.form.stormNodeConfigList = this.form.stormNodeConfigList.map(
        (item) => ({
          ...item,
          resourceId: item.resourceId || item.linkId,
        })
      );

      this.testBeeperResult = Date.now();
      this.form.topic = `storm_test_result`;

      stormService.test(this.form).then((res) => {
        if (res.status === 200) {
          // this.testBeeperResult = res.data;
          this.$message({
            message: res.message,
            type: "success",
          });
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

    changeSwitchSingle(val, row) {
      row.enable = val;
    },

    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      return {
        rowspan: 1,
        colspan: 1,
      };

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
      this.testResult = false;
      this.testBeeperResult = "";
      if (val.storm_test_result.length > 0) {
        this.testResultForm = JSON.parse(val.storm_test_result[0]);
      }
    },

    resourceChange(id, val) {
      // console.log("🚀 ~ resourceChange ~ val:", val);
      this.resourceObj = val;
      const { resourceId } = val;
      resourceService.getResourceById(id, "ports").then((res) => {
        const existPorts = this.linksTable.map(
          (item) => `${item.resourceId}-${item.index}`
        );
        this.portsTable = [];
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

      // stormService
      //   .getNodeInfo({ linkIds: [], resourceIds: [val.id] })
      //   .then((res) => {
      //     console.log("res", res);
      //   });
    },

    confirmCustomPoint() {
      this.customPointDialog = false;
      const needConcat = [];
      const selection = this.$refs.portsTable.getSelection();
      const currentLinksId = this.linksTable.map((item) => item.tableId);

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
            enable: false,
            flag: "1",
          });
        }
      });

      this.linksTable = this.linksTable.concat(needConcat);
      this.switchAll = false;
      this.portsTable = [];
    },

    addNewRule() {
      this.$toPage({
        name: "stormSettingAdd",
      });
    },

    headerOperate(type) {
      const selection = this.linkTableSelection;
      switch (type) {
        case "delete":
          if (selection.some((item) => item.flag === "0")) {
            this.$message.warning("存在不能删除的类型！");
            return;
          }
          const deleteIds = selection
            .filter((item) => item.flag === "1")
            .map((item) => item.tableId);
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

    linksTableSelect(val) {
      this.linkTableSelection = val;
    },

    deleteLinkTableItem(item) {
      const { tableId, flag } = item;
      if (flag === "0") {
        this.$message.warning("预置节点不可删除");
        return;
      }
      this.linksTable = this.linksTable.filter((item) => item.tableId !== tableId);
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
.storm-detect {
  padding-right: 8px !important;
  span {
    color: var(--basic-font-color);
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
</style>
