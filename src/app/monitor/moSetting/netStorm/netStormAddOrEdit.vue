
<template>
  <div class="container syslog-setting-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button v-show="!preview" type="primary" @click="save"
          >保存</hite-button
        >
        <hite-button type="primary" @click="testEvent">测试</hite-button>
      </div>
      <section class="main-content storm-setting">
        <hite-form
          :model="form"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本设置" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="监测规则">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        :readonly="preview"
                      ></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="规则状态">
                      <el-switch :disabled="preview" v-model="form.enable" />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="频率（秒）">
                      <el-input-number
                        controls-position="right"
                        :disabled="preview"
                        v-model="form.interval"
                        :min="0"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="采集器进广播包">
                      <el-input-number
                        :disabled="preview"
                        controls-position="right"
                        v-model="form.collectorInPkt"
                        :readonly="preview"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="进广播包(pps)">
                      <el-checkbox
                        :disabled="true"
                        v-model="form.inPktEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="preview"
                        v-model="form.inPkt"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="出广播包(pps)">
                      <el-checkbox
                        :disabled="true"
                        v-model="form.outPktEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="preview"
                        v-model="form.outPkt"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="进丢包数(pps)">
                      <el-checkbox
                        :disabled="true"
                        v-model="form.inDiscardEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="preview"
                        v-model="form.inDiscard"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="出丢包数(pps)">
                      <el-checkbox
                        :disabled="true"
                        v-model="form.outDiscardEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="preview"
                        v-model="form.outDiscard"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="设备CPU使用率(%)">
                      <el-checkbox
                        :disabled="true"
                        v-model="form.cpuEnable"
                      ></el-checkbox>
                      <el-input-number
                        class="w95"
                        controls-position="right"
                        :disabled="preview"
                        v-model="form.cpu"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="设备联通状态">
                      <el-checkbox
                        :disabled="true || preview"
                        v-model="form.connectedEnable"
                      ></el-checkbox>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="采集器">
                      <samplingSelect
                        :disabled="preview"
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
                        :min="0"
                        :max="100"
                        v-model="form.stormRate"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <span>{{ this.totalPoints }}</span>
                    <span>/</span>
                    <span>{{ this.summerPoints }}</span>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <hite-form-item label="监测点">
                      <span class="detect-info">设备: {{ this.device }}</span>
                      <span class="detect-info">端口: {{ this.port }}</span>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="24">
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
                        <el-table-column label="全部开关" width="100">
                          <template slot="header" slot-scope="scope">
                            <el-switch
                              @change="changeSwitchAll"
                              v-model="switchAll"
                            />
                          </template>
                          <template slot-scope="scope">
                            <el-switch
                              v-model="scope.row.enable"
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
        <div slot="footer" class="dialog-footer">
          <hite-button @click="testLoading = false">取消</hite-button>
        </div>
      </hite-dialog>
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
        collectorInPkt: 1000,
        inPkt: 1000,
        inPktEnable: true,
        outPkt: 1000,
        outPktEnable: true,
        inDiscard: 1000,
        inDiscardEnable: true,
        outDiscard: 1000,
        outDiscardEnable: true,
        cpu: 100,
        cpuEnable: true,
        connectedEnable: true,
        stormNodeConfigList: [],
        collectorCount: 0,
        stormRate: 0,
      },
      preview: false,
      linksTable: [],
      switchAll: false,
      testLoading: false,
      testResult: false,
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
      const enableDevice = this.linksTable.filter((item) => item.enable);
      return enableDevice.length;
    },
    summerPoints() {
      return this.device * 2 + this.port * 4 + 1;
    },
    totalPoints() {
      return Math.round((this.form.stormRate / 100) * this.summerPoints);
    },
  },

  watch: {
    "form.label": {
      handler: debounce(function (val) {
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
    if (this.$route.name === "stormSettingPreview") {
      this.preview = true;
    }

    stormService.getNodeInfo().then((res) => {
      const nodeData = res.data;
      if (nodeData) {
        const id = this.$route.params.id;
        if (id) {
          stormService.getInfo(id).then((res) => {
            if (res.data) {
              this.form = res.data;
              this.reRenderLinkTalbe(nodeData);
            }
          });
        } else {
          this.reRenderLinkTalbe(nodeData);
        }
      }
    });
  },

  methods: {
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
      this.$toPage(
        {
          name: "stormSetting",
        },
        true
      );
    },
    save() {
      const saveCallBack = (res) => {
        if (res.status === 200) {
          this.$message({
            message: "保存成功",
            type: "success",
          });
          if (res.data) {
            this.$toPage(
              {
                name: "stormSetting",
                params: {
                  id: res.data,
                },
              },
              true
            );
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
      this.form.stormNodeConfigList = this.form.stormNodeConfigList.map(
        (item) => ({
          ...item,
          resourceId: item.linkId,
        })
      );

      stormService.test(this.form).then((res) => {
        if (res.status === 200) {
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
          if (fromPortId) {
            tempFromObj.enable = existItem.fromEnable;
            result.push(tempFromObj);
          }
          if (toPortId) {
            tempToObj.enable = existItem.toEnable;
            result.push(tempToObj);
          }
        } else {
          if (fromPortId) {
            tempFromObj.enable = false;
            result.push(tempFromObj);
          }
          if (toPortId) {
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
</style>
