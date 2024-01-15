
<template>
  <div class="container syslog-setting-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button v-show="!ifDetailMode" type="primary" @click="save"
          :disabled="!unsave && ifEditMode">保存</hite-button
        >
        <hite-button type="primary" @click="testEvent">测试</hite-button>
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
                    <hite-form-item label="监测规则" prop="label">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        :readonly="ifDetailMode"
                      ></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="规则状态">
                      <el-switch
                        :disabled="ifDetailMode"
                        v-model="form.enable"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="频率（秒）">
                      <el-input-number
                        controls-position="right"
                        :disabled="ifDetailMode"
                        v-model="form.interval"
                        :min="1"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="采集器进广播包(pps)">
                      <el-input-number
                        :disabled="ifDetailMode"
                        controls-position="right"
                        v-model="form.collectorInPkt"
                        :readonly="ifDetailMode"
                        :min="1"
                        :max="99999999"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item
                      label="进广播包(pps)"
                      class="el-form-item-with-ckb"
                    >
                      <el-checkbox
                        :disabled="ifDetailMode"
                        v-model="form.inPktEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="ifDetailMode"
                        v-model="form.inPkt"
                        :min="1"
                        :max="99999999"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item
                      label="出广播包(pps)"
                      class="el-form-item-with-ckb"
                    >
                      <el-checkbox
                        :disabled="ifDetailMode"
                        v-model="form.outPktEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="ifDetailMode"
                        v-model="form.outPkt"
                        :min="1"
                        :max="99999999"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item
                      label="进丢包数(pps)"
                      class="el-form-item-with-ckb"
                    >
                      <el-checkbox
                        :disabled="ifDetailMode"
                        v-model="form.inDiscardEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="ifDetailMode"
                        v-model="form.inDiscard"
                        :min="1"
                        :max="99999999"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item
                      label="出丢包数(pps)"
                      class="el-form-item-with-ckb"
                    >
                      <el-checkbox
                        :disabled="ifDetailMode"
                        v-model="form.outDiscardEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="ifDetailMode"
                        v-model="form.outDiscard"
                        :min="1"
                        :max="99999999"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item
                      label="设备CPU使用率(%)"
                      class="el-form-item-with-ckb"
                    >
                      <el-checkbox
                        :disabled="ifDetailMode"
                        v-model="form.cpuEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="ifDetailMode"
                        v-model="form.cpu"
                        :max="100"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="设备联通状态">
                      <el-checkbox
                        :disabled="ifDetailMode"
                        v-model="form.connectedEnable"
                      ></el-checkbox>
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
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="资源设置" name="2">
              <main class="content">
                <el-row
                  :style="`visibility: ${
                    device + port > 0 ? 'visible' : 'hidden'
                  }`"
                >
                  <el-col :span="12">
                    <hite-form-item label="风暴认定(%)" class="storm-detect">
                      <el-input-number
                        controls-position="right"
                        :min="1"
                        :max="100"
                        v-model="form.stormRate"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12" class="total-text">
                    <span>{{ this.totalPoints }}</span>
                    <span>/</span>
                    <span>{{ this.summerPoints }}</span>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <hite-form-item label="监测点" class="storm-table-top">
                      <span class="detect-info">设备: {{ this.device }}</span>
                      <span class="detect-info">端口: {{ this.port }}</span>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="24">
                    <hite-form-item label="">
                      <div class="static-table-container">
                        <el-table
                          class="static-table-wrapper"
                          :data="linksTable"
                          style="width: 100%"
                          max-height="500"
                          header-row-class-name="headerRowClassName"
                          row-class-name="rowClassName"
                          cell-class-name="cellClassName"
                          :span-method="objectSpanMethod"
                          border
                        >
                          <el-table-column
                            prop="linkLabel"
                            label="核心链路"
                            width="300"
                          >
                          </el-table-column>
                          <el-table-column
                            prop="resource"
                            label="设备"
                            width="240"
                          >
                          </el-table-column>
                          <el-table-column prop="port" label="端口">
                          </el-table-column>
                          <el-table-column prop="vlan" label="Vlan">
                          </el-table-column>
                          <el-table-column label="全部开关" width="110">
                            <template slot="header" slot-scope="scope">
                              <hite-switch
                                v-model="switchAll"
                                :active-color="
                                  $$theme === 'light' ? '#1890FF' : '#147BF4'
                                "
                                inactive-color="#ff4949"
                                active-text="启用"
                                inactive-text="停用"
                                @change="changeSwitchAll"
                              />
                            </template>
                            <template slot-scope="scope">
                              <hite-switch
                                v-model="scope.row.enable"
                                :active-color="
                                  $$theme === 'light' ? '#1890FF' : '#147BF4'
                                "
                                inactive-color="#ff4949"
                                active-text="启用"
                                inactive-text="停用"
                                @change="
                                  (val) =>
                                    changewitchSingle(
                                      val,
                                      scope.row.linkId,
                                      scope.row.type
                                    )
                                "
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

      <hite-dialog title="测试" :visible.sync="testLoading" width="60%">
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

      <hite-beeper
        type="websocket"
        :topics="`storm_test_result`"
        @beep="listenWebsocket"
      ></hite-beeper>
    </section>
  </div>
</template>

<script>
import samplingSelect from "@/app/components/sampling-select/index.vue";
import stormService from "@/api/monitor/netStormSetting.js";
import { debounce } from "lodash";
import jsonData from "@/app/monitor/topology/g6Assets/loading.json";

export default {
  name: "HportalNetStomAddOrEdit",
  components: {
    samplingSelect,
  },
  created() {},
  data() {
    return {
      lottieOptions: {
        jsonData,
      },
      form: {
        id: null,
        label: "",
        interval: 5,
        collectorId: null,
        collectorInPkt: "1000",
        inPkt: "1000",
        inPktEnable: true,
        outPkt: "1000",
        outPktEnable: true,
        inDiscard: "1000",
        inDiscardEnable: true,
        outDiscard: "1000",
        outDiscardEnable: true,
        cpu: "",
        cpuEnable: true,
        connectedEnable: true,
        stormNodeConfigList: [],
        collectorCount: 0,
        stormRate: 30,
        enable: "",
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
        (item) => item.enable && item.port
      );
      return enableDevice.length;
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
        1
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
        if(!this.form.id) {
          return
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
    this.getDetail().then(() => {
      this.$nextTick(() => {
        this.ifEditMode && this.$watchPropsChange(['form', 'linksTable'] )
      })
    })
  },

  methods: {
    getDetail() {
      return new Promise((resolve, reject) => {
        stormService.getNodeInfo().then((res) => {
          const nodeData = res.data;
          if (nodeData) {
            const id = this.$route.params.id;
            if (id) {
              stormService.getInfo(id).then((res) => {
                if (res.status === 200) {
                  this.form = res.data;
                  this.reRenderLinkTalbe(nodeData);
                  resolve()
                } else {
                  reject()
                  this.$errorTip(res.message)
                }
              });
            } else {
              reject()
              this.reRenderLinkTalbe(nodeData);
            }
          }
        });
      })
    },
    reRenderLinkTalbe(nodeData) {
      this.recombineLinksTable(nodeData);

      const links = this.form.stormNodeConfigList.reduce((acc, curr) => {
        acc[curr.resourceId] = curr;
        return acc;
      }, {});
      this.linksTable.map((item) => {
        const linkIds = Object.keys(links);
        if (linkIds.includes(item.linkId.toString())) {
          if (item.type === "from") {
            item.enable = links[item.linkId].fromEnable;
          } else {
            item.enable = links[item.linkId].toEnable;
          }
        }
        return item;
      });
    },
    goback() {
      if(this.unsave) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'stormSetting'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'stormSetting'
        }, true)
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
              this.unsave = false
            })
          })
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
      this.form.stormNodeConfigList = this.form.stormNodeConfigList
        .filter((item) => item.fromEnable || item.toEnable)
        .map((item) => ({
          ...item,
          resourceId: item.linkId,
        }));
      if (this.form.id) {
        stormService.edit(this.form).then((res) => {
          saveCallBack(res);
        });
      } else {
        stormService.create(this.form).then((res) => {
          saveCallBack(res);
        });
      }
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

    recombineLinksTable(data) {
      const result = [];
      data.forEach((item, index) => {
        const {
          linkId,
          linkLabel,
          fromPortId,
          toPortId,
          fromResourceLabel,
          toResourceLabel,
          fromPortName,
          toPortName,
          fromPortVlan,
          toPortVlan,
          fromResourceId,
          toResourceId,
        } = item;
        let tempFromObj = {
          linkId,
          linkLabel,
          resource: fromResourceLabel,
          resourceId: fromResourceId,
          port: fromPortName,
          vlan: fromPortVlan,
          type: "from",
        };
        let tempToObj = {
          linkId,
          linkLabel,
          resource: toResourceLabel,
          resourceId: toResourceId,
          port: toPortName,
          vlan: toPortVlan,
          type: "to",
        };
        let isExist = false;
        let existItem = null;
        this.form.stormNodeConfigList.forEach((nodeItem) => {
          isExist = nodeItem.linkId === item.linkId;
          if (isExist) {
            existItem = nodeItem;
          }
        });
        if (isExist) {
          if (fromResourceId) {
            tempFromObj.enable = existItem.fromEnable;
            result.push(tempFromObj);
          }
          if (toResourceId) {
            tempToObj.enable = existItem.toEnable;
            result.push(tempToObj);
          }
        } else {
          if (fromResourceId) {
            tempFromObj.enable = false;
            result.push(tempFromObj);
          }
          if (toResourceId) {
            tempToObj.enable = false;
            result.push(tempToObj);
          }
        }
      });
      this.linksTable = result;
    },

    recombineStormNodeConfigList(val) {
      const tempObj = {};
      this.linksTable.forEach((item) => {
        if (!tempObj[item.linkId]) {
          tempObj[item.linkId] = {
            linkId: item.linkId,
            fromEnable: false,
            toEnable: false,
          };
        }
        if (item.type === "from") {
          tempObj[item.linkId].fromEnable = val;
        } else {
          tempObj[item.linkId].toEnable = val;
        }
        item.enable = val;
      });
      const newList = Object.entries(tempObj).map((item) => {
        return item[1];
      });
      this.form.stormNodeConfigList = newList;
    },

    changeSwitchAll(val) {
      this.linksTable.map((item) => {
        item.enable = val;
        return item;
      });
      this.recombineStormNodeConfigList(val);
    },

    changewitchSingle(val, id, type) {
      // console.log("🚀 ~ changewitchSingle ~ val, id, type:", val, id, type);
      let isExist = false;
      let nowItem = null;
      this.form.stormNodeConfigList.forEach((item) => {
        isExist = item.linkId === id;
        if (isExist) {
          nowItem = item;
        }
      });
      if (nowItem) {
        nowItem[`${type}Enable`] = val;
      } else {
        nowItem = { linkId: id };
        nowItem.fromEnable = type === "from" ? val : false;
        nowItem.toEnable = type === "to" ? val : false;
        this.form.stormNodeConfigList.push(nowItem);
      }
    },

    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      // return {
      //   rowspan: 1,
      //   colspan: 1,
      // };
      if (columnIndex === 0) {
        if (rowIndex % 2 === 0) {
          return {
            rowspan: 2,
            colspan: 1,
          };
        } else {
          return {
            rowspan: 0,
            colspan: 0,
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
</style>
