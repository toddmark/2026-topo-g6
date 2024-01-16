
<template>
  <div class="container syslog-setting-container">
    <hite-no-data v-if="status == 404" info="规则已删除!"></hite-no-data>
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
      </div>
      <section class="main-content storm-setting">
        <hite-form
          :model="form"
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
                    <hite-form-item label="监测规则">
                      <hite-input
                        v-model="form.label"
                        placeholder="请输入"
                        :readonly="ifDetailMode"
                      ></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="采集器进广播包(pps)">
                      <el-input-number
                        :disabled="ifDetailMode"
                        controls-position="right"
                        v-model="form.collectorInPkt"
                        :readonly="ifDetailMode"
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
                        :disabled="ifDetailMode"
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
                        :disabled="ifDetailMode"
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
                        :disabled="ifDetailMode"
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
                        :disabled="ifDetailMode"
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
                        :disabled="ifDetailMode"
                        v-model="form.cpu"
                      ></el-input-number>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="设备联通状态">
                      <el-checkbox
                        :disabled="true"
                        v-model="form.connectedEnable"
                      ></el-checkbox>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="资源设置" name="2">
              <main class="content">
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
                            prop="resourceLabel"
                            label="设备"
                            width="300"
                          >
                          </el-table-column>
                          <el-table-column
                            prop="connector"
                            label="连通状态"
                            width="240"
                          >
                            <template slot-scope="scope">
                              <span
                                v-if="scope.row.connector"
                                class=""
                                >连通</span
                              >
                              <span v-else class="error-storm-text">断开</span>
                            </template>
                          </el-table-column>
                          <el-table-column prop="cpu" label="CPU使用率(%)">
                            <template slot-scope="scope">
                              <span
                                :class="
                                  isNaN(scope.row.cpu) ? 'error-storm-text' : ''
                                "
                                >{{ scope.row.cpu }}</span
                              >
                            </template>
                          </el-table-column>
                          <el-table-column prop="portName" label="端口">
                          </el-table-column>
                          <el-table-column prop="inPkt" label="进广播包(pps)">
                            <template slot-scope="scope">
                              <span
                                :class="
                                  isNaN(scope.row.inPkt)
                                    ? 'error-storm-text'
                                    : ''
                                "
                                >{{ scope.row.inPkt }}</span
                              >
                            </template>
                          </el-table-column>
                          <el-table-column prop="outPkt" label="出广播包(pps)">
                            <template slot-scope="scope">
                              <span
                                :class="
                                  isNaN(scope.row.outPkt)
                                    ? 'error-storm-text'
                                    : ''
                                "
                                >{{ scope.row.outPkt }}</span
                              >
                            </template>
                          </el-table-column>
                          <el-table-column
                            prop="outDiscard"
                            label="出丢包数(pps)"
                          >
                            <template slot-scope="scope">
                              <span
                                :class="
                                  isNaN(scope.row.outDiscard)
                                    ? 'error-storm-text'
                                    : ''
                                "
                                >{{ scope.row.outDiscard }}</span
                              >
                            </template>
                          </el-table-column>
                          <el-table-column prop="vlan" label="vlan">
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
    </section>
  </div>
</template>

<script>
import stormService from "@/api/monitor/netStormSetting.js";
import { debounce } from "lodash";

export default {
  name: "HportalNetStorm",
  components: {},
  created() {},
  data() {
    return {
      form: {
        id: null,
        label: "",
        interval: 0,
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
      },
      stormDetect: 0,
      linksTable: [],
      status,
    };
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
  computed: {
    device() {
      const enableDevice = this.linksTable.filter((item) => item.enable);
      return enableDevice.length;
    },
    port() {
      const enableDevice = this.linksTable.filter((item) => item.enable);
      const { inPkt, outPkt, inDiscard, outDiscard, cpu } = this.form;
      return (
        enableDevice.length *
        (inPkt + outPkt + inDiscard + outDiscard + cpu + 1 + 1)
      );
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
      return this.$route.name.includes("Detail");
    },
  },

  mounted() {
    const id = this.$route.params.id;
    if (id) {
      stormService.stormAlarmById(id).then((res) => {
        if (res.data) {
          const { detectorExpression, stormDataList } = res.data;
          this.linksTable = stormDataList;
          try {
            const formObj = JSON.parse(detectorExpression);
            this.form = formObj;
          } catch (error) {
            console.error("json parse", error);
          }
        }
        this.status = res.status;
      });
    }
  },

  methods: {
    goback() {
      this.$toPage(
        {
          name: "netStorm",
        },
        true
      );
    },

    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      // if (columnIndex === 0) {
      //   if (rowIndex % 2 === 0) {
      //     return {
      //       rowspan: 2,
      //       colspan: 1,
      //     };
      //   } else {
      //     return {
      //       rowspan: 0,
      //       colspan: 0,
      //     };
      //   }
      // }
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
.error-storm-text {
  color: #e52626;
}

.storm-table-top {
  ::v-deep .el-form-item__content {
    border: 1px solid var(--header-row-class-name-border-color);
    border-bottom: none;
    position: relative;
    top: 5px;
    padding-left: 15px;
    padding-top: 2px;
  }
}
</style>
