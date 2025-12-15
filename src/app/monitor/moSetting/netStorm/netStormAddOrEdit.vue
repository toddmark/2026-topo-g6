<template>
  <div class="container syslog-setting-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button
          key="save"
          v-show="!ifDetailMode"
          @click="save"
          :disabled="!unsave && !ifAddMode"
          >保存</hite-button
        >
        <hite-button key="test" @click="testEvent">测试</hite-button>
        <hite-button
          v-if="ifDetailMode && !form.enable"
          key="edit"
          @click="goEdit"
          permission="monitor:netStorm:edit"
          >编辑</hite-button
        >
        <hite-button
          v-if="ifEditMode || ifDetailMode"
          key="add"
          @click="addNewRule"
          permission="monitor:netStorm:add"
          >新增</hite-button
        >
        <hite-button
          v-if="(ifEditMode || ifDetailMode) && $isDevMode()"
          key="algorithm"
          permission="monitor:netStorm:edit"
          @click="openRuleAlgorithmDialog"
          >定位算法</hite-button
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
                        :maxlength="50"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="规则状态">
                      <hite-switch
                        :disabled="ifDetailMode || ifEditMode"
                        v-model="form.enable"
                      />
                      <span v-if="!form.enable" class="red-column">停用</span>
                      <span v-else-if="form.enable" class="green-column"
                        >启用</span
                      >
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
                  <hite-col :span="12">
                    <hite-form-item label="告警名称">
                      <hite-input v-model="form.messageFormat" :readonly="ifDetailMode" />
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
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="">
                      <hite-tip>通配符：${告警规则}、${告警等级}、${告警类型}、${当前值}、${告警时间}</hite-tip>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="参数设置" name="2">
              <main class="content">
                <hite-row>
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
                  <hite-col :span="12">
                    <hite-form-item label="采集器">
                      <samplingSelect
                        @change="samplingSelectChange"
                        first
                        :disabled="ifDetailMode"
                        v-model="form.collectorId"
                      ></samplingSelect>
                    </hite-form-item>
                  </hite-col>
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
                  <hite-col v-show="form.inPktEnable" :span="12">
                    <hite-form-item
                      label="端口入广播包(pps)"
                      class="el-form-item-with-ckb"
                    >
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
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="资源监测" name="3">
              <main class="content" style="padding-left: 86px">
                <div class="header-show">
                  <span class="detect-info detect-info-total">合计</span>
                  <span class="detect-info"
                    >资源：{{ this.realDeviceNum }}</span
                  >
                  <span class="detect-info">端口：{{ this.realPortNum }}</span>
                  <span class="detect-info"
                    >VLAN：{{ this.vlan }}{{ this.allVlanString }}</span
                  >
                </div>
                <hite-row>
                  <resource-tabs
                    ref="resourceTabs"
                    :resourceList="stormNodeConfigList"
                    :resourceLinks="resourceLinks"
                    :topology="topology"
                    :readonly="ifDetailMode"
                    @change-unsave-true="changeUnsaveTrue"
                  />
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
        class="common-dialog"
        title="测试"
        :visible.sync="testLoading"
        width="1200px"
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
                <hite-form-item label="当前值">
                  <hite-col :span="6">
                    <hite-input
                      :readonly="true"
                      :value="testResultForm.errorRate != null? testResultForm.errorRate: ''"
                    />
                  </hite-col>
                  <hite-col :span="18">
                    <hite-input
                      :readonly="true"
                      :value="testResultForm.errorCount != null && testResultForm.stormCount != null? (testResultForm.errorCount + '/' + testResultForm.stormCount): ''"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="总耗时(ms)">
                  <hite-input
                    style="padding: 0 5px"
                    :readonly="true"
                    v-model="testResultForm.interval"
                  />
                </hite-form-item>
              </hite-col>

              <hite-col v-show="form.inPktEnable" :span="12">
                <hite-form-item label="最大入广播包(pps)">
                  <hite-col :span="6">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inPkt"
                    />
                  </hite-col>
                  <hite-col :span="18">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inPktLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col v-show="form.outPktEnable" :span="12">
                <hite-form-item label="最大出广播包(pps)">
                  <hite-col :span="6">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outPkt"
                    />
                  </hite-col>
                  <hite-col :span="18">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outPktLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col v-show="form.inDiscardEnable" :span="12">
                <hite-form-item label="最大入丢包数(pps)">
                  <hite-col :span="6">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inDiscard"
                    />
                  </hite-col>
                  <hite-col :span="18">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.inDiscardLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col v-show="form.outDiscardEnable" :span="12">
                <hite-form-item label="最大出丢包数(pps)">
                  <hite-col :span="6">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outDiscard"
                    />
                  </hite-col>
                  <hite-col :span="18">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.outDiscardLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col v-show="form.cpuEnable" :span="12">
                <hite-form-item label="最大CPU使用率(%)">
                  <hite-col :span="6">
                    <hite-input :readonly="true" v-model="testResultForm.cpu" />
                  </hite-col>
                  <hite-col :span="18">
                    <hite-input
                      :readonly="true"
                      v-model="testResultForm.cpuLabel"
                    />
                  </hite-col>
                </hite-form-item>
              </hite-col>

              <hite-col v-show="form.collectorInPktEnable" :span="12">
                <hite-form-item label="采集器入广播包(pps)">
                  <hite-input
                    class="float-collect"
                    v-model="testResultForm.collectorServerInPkt"
                    readonly
                  />
                </hite-form-item>
              </hite-col>

              <hite-col :span="12">
                <hite-form-item label="采集器名称">
                  <samplingSelect
                    class="float-collect"
                    first
                    disabled
                    v-model="form.collectorId"
                  ></samplingSelect>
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

              <hite-col v-show="form.connectedEnable" :span="24">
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
      <hite-beeper
        type="websocket"
        topics="storm_test_result"
        @beep="listenWebsocket"
      ></hite-beeper>
    </section>
    <rule-algorithm-dialog
      v-if="ruleAlgorithmDialogCfg.visible"
      :visible="ruleAlgorithmDialogCfg.visible"
      :ruleId="ruleAlgorithmDialogCfg.ruleId"
      @save-success="updateScript"
      @close="closeRuleAlgorithmDialog"
    ></rule-algorithm-dialog>
  </div>
</template>
<script src="./netStormAddOrEdit.js"></script>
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
  margin-right: 16px;
  font-size: 14px;
  line-height: 22px;
  display: inline-block;
}
.detect-info-total {
  margin-right: 14px;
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
        margin-right: 19px;
        display: flex;
        align-items: center;
        .el-checkbox__input {
          font-size: 0;
        }
        .el-checkbox__label {
          line-height: 1;
        }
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
  font-size: 0;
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
