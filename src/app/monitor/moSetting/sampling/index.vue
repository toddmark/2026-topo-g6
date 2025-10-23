<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <div>
          <hite-button class="btn" v-permission="['monitor:sampling:add']" @click="addClick">新增</hite-button>
        </div>
        <div class="table-wrapper" ref="tableWrapper">
          <hite-static-table ref="samplingTable" :config="tableConfig" :value="page" :adaptive="true" force-show-operation>
            <template v-slot:row="data">
              <hite-cell-tooltip
                v-if="data.column.name === 'ip'"
                :value="data.row.ip"
                is-link
                @click="toSamplingManagementPage(data.row)"
              />
              <span
                v-if="data.column.name === 'status'"
                :class="getTramAlarmStatusColor(data.row.status)"
              >
                {{ data.row.status === "1" ? "启用" : "停用" }}
              </span>
              <span
                v-if="data.column.name === 'runningStatus'"
                :class="getTramAlarmStatusColor(data.row.runningStatus)"
              >
                {{ data.row.runningStatus === "1" ? "在线" : "离线" }}
              </span>
            </template>
            <template v-slot:expand="expand">
              <hite-static-table
                ref="childTable"
                :config="childTableConfig"
                :value="getChildTablePage(expand)"
                no-hover
              >
                <template v-slot:row="data">
                  <span
                    v-if="['status', 'runningStatus'].includes(data.column.name)"
                    :class="getStatusColor({ value: data.row[data.column.name] })"
                  >
                    {{ getStatusText({ value: data.row[data.column.name] }) }}
                  </span>
                </template>
              </hite-static-table>
            </template>
          </hite-static-table>
        </div>
      </div>
    </div>
    <hite-dialog class="common-dialog" :visible.sync="add.visible" title="新增采集器" width="65%" top="9vh" :show-close="true" @close="closeAdd">
      <main class="content">
        <hite-form v-if="add.visible" ref="add" label-width="90px" :model="add.data" :rules="add.rules" style="padding: 16px 53px 11px 85px;">
          <el-row>
            <el-col :span="12">
              <hite-form-item label="采集器名称" prop="label">
                <hite-input v-model="add.data.label" :maxlength="50" placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="管理状态" prop="status">
                <hite-switch
                  v-model="add.data.status"
                  active-value="1"
                  inactive-value="0"
                  active-text="启用"
                  inactive-text="停用">
                </hite-switch>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="IP地址" prop="ip">
                <hite-ip-address v-model="add.data.ip" :readonlys="getIpReadonly({ data: add.data })"></hite-ip-address>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="分布式部署" prop="installMode">
                <hite-switch
                  v-model="add.data.installMode"
                  :active-value="1"
                  :inactive-value="0"
                  active-text="是"
                  inactive-text="否"
                  @change="(value) => handleInstallModeChange({ value, data: add.data })"
                >
                </hite-switch>
              </hite-form-item>
            </el-col>
            <el-col :span="24">
              <!-- <hite-form-item label="管理网段" prop="ipRange">
                <hite-ip-range v-model="add.data.ipRange" :multiple="true"></hite-ip-range>
              </hite-form-item> -->
              <hite-form-item label="描述" prop="description">
                <hite-input v-model="add.data.description" maxlength="255" type="textarea" :rows="3"
                  placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
          </el-row>
        </hite-form>
      </main>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeAdd">取消</hite-button>
        <hite-button @click="confirmAdd">确定</hite-button>
      </span>
    </hite-dialog>
    <hite-dialog class="common-dialog" :visible.sync="edit.visible" title="编辑采集器" width="65%" top="9vh" :show-close="true" @close="closeEdit">
      <main class="content">
        <hite-form v-if="edit.visible" ref="edit" :model="edit.data" :rules="edit.rules" label-width="90px" style="padding: 16px 53px 11px 85px;">
          <el-row>
            <el-col :span="12">
              <hite-form-item label="采集器名称" prop="label">
                <hite-input
                  v-model="edit.data.label"
                  placeholder="请输入"
                  :maxlength="50"
                ></hite-input>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="管理状态" prop="status">
                <hite-switch
                  v-model="edit.data.status"
                  active-value="1"
                  inactive-value="0"
                  active-text="启用"
                  inactive-text="停用">
                </hite-switch>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="IP地址" prop="ip">
                <hite-ip-address v-model="edit.data.ip" :readonlys="getIpReadonly({ data: edit.data })"></hite-ip-address>
              </hite-form-item>
            </el-col>
            <el-col :span="12">
              <hite-form-item label="分布式部署" prop="installMode">
                <hite-switch
                  v-model="edit.data.installMode"
                  :active-value="1"
                  :inactive-value="0"
                  active-text="是"
                  inactive-text="否"
                  @change="(value) => handleInstallModeChange({ value, data: edit.data })"
                >
                </hite-switch>
              </hite-form-item>
            </el-col>
            <el-col :span="22">
              <!-- <hite-form-item label="管理网段" label-width="150px" v-if="edit.data.appId != 'default-sampling' && edit.data.appId != 'default-trap'">
                <hite-ip-range v-model="edit.data.ipRange" :multiple="true"></hite-ip-range>
              </hite-form-item> -->
              <hite-form-item label="描述" prop="description">
                <hite-input v-model="edit.data.description" maxlength="255" type="textarea" :rows="3"
                  placeholder="请输入"></hite-input>
              </hite-form-item>
            </el-col>
          </el-row>
        </hite-form>
      </main>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEdit">取消</hite-button>
        <hite-button  @click="confirmEdit">确定</hite-button>
      </span>
    </hite-dialog>
    <hite-dialog class="common-dialog" title="指标采集设置" :visible.sync="samplingDialogVisible" width="800px" @closed="samplingDialogClosed">
      <div class="dialog-wrapper" v-loading="samplingDialogLoading">
        <hite-form :model="samplingForm" :rules="samplingFormRules" label-position="right" label-width="150px" ref="samplingForm" class="dialog-form">
          <hite-row v-if="samplingForm.appId != 'default-sampling'">
            <hite-col :span="24">
              <hite-form-item label="管理网段" prop="ipRange" key="ipRange">
                <hite-ip-range v-model="samplingForm.ipRange" :multiple="true"></hite-ip-range>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row v-if="samplingForm.appId != 'default-sampling'">
            <hite-col :span="24" style="display: flex">
              <hite-form-item
                label="资源类型"
                prop="metaClassList"
                key="metaClassList"
                style="flex: 1;"
              >
                <meta-resource
                  v-model="samplingForm.metaClassList"
                  :multiple="true"
                  ignore="Link"
                ></meta-resource>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="24" style="display: flex">
              <hite-form-item label="Profinet扫描端口" prop="interfaces" key="pnInterfaces" style="flex: 1;">
                <hite-select v-model="samplingForm.parameters.pnInterfaces" :multiple="true" :options="samplingForm.parameters.interfaces">
                </hite-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer" v-loading="samplingDialogLoading" element-loading-text=" " element-loading-spinner=" ">
        <hite-button type="default" @click="cancelSamplingReceive">取消</hite-button>
        <hite-button @click="confirmSamplingReceive">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      class="common-dialog logSetting-dialog"
      title="日志设置"
      :visible.sync="trapReceiveDialogVisible"
      width="800px"
      top="8vh"
      @closed="trapReceiveDialogClosed"
    >
      <div
        class="dialog-wrapper"
        v-if="trapReceiveDialogVisible"
        v-loading="trapReceiveDialogLoading"
      >
        <hite-collapse>
          <hite-collapse-item title="Trap接收设置" name="0">
            <hite-form
              :model="trapReceiveForm"
              :rules="trapReceiveFormRules"
              label-position="right"
              label-width="80px"
              ref="trapReceiveForm"
              class="dialog-form"
            >
              <hite-row>
                <hite-col :span="12">
                  <hite-form-item label="接收状态" prop="enable" key="enable">
                    <hite-switch
                      v-model="trapReceiveForm.enable"
                      :active-value="true"
                      :inactive-value="false"
                      active-text="启用"
                      inactive-text="停用"
                    >
                    </hite-switch>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="侦听端口" prop="port" key="port">
                    <hite-select
                      v-model="trapReceiveForm.port"
                      :options="trapReceivePortOpts"
                      allow-create
                      filterable
                      multiple
                      default-first-option
                      placeholder="请选择"
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
              </hite-row>
              <hite-row>
                <hite-form-item label="管理IP" prop="ip" key="ip">
                  <hite-ip-range
                    v-model="trapReceiveForm.ip"
                    :multiple="true"
                  ></hite-ip-range>
                </hite-form-item>
              </hite-row>
            </hite-form>
          </hite-collapse-item>
          <hite-collapse-item title="Syslog接收设置" name="1">
            <hite-form
              :model="syslogReceiveForm"
              :rules="syslogReceiveFormRules"
              label-position="right"
              label-width="100px"
              ref="syslogReceiveForm"
              class="dialog-form"
            >
              <hite-row>
                <hite-col :span="12">
                  <hite-form-item label="接收状态" prop="enable">
                    <hite-switch
                      v-model="syslogReceiveForm.enable"
                      :active-value="true"
                      :inactive-value="false"
                      active-text="启用"
                      inactive-text="停用"
                    >
                    </hite-switch>
                  </hite-form-item>
                </hite-col>
              </hite-row>
              <hite-row>
                <hite-form-item label="端口" prop="port">
                  <hite-select
                    v-model="syslogReceiveForm.port"
                    :options="syslogReceivePortOpts"
                    allow-create
                    filterable
                    multiple
                    default-first-option
                    placeholder="请选择"
                  ></hite-select>
                </hite-form-item>
              </hite-row>
              <hite-row>
                <hite-form-item label="管理IP" prop="ip">
                  <hite-ip-range
                    v-model="syslogReceiveForm.ip"
                    :multiple="true"
                  ></hite-ip-range>
                </hite-form-item>
              </hite-row>
              <hite-row>
                <hite-form-item label="等级" prop="level">
                  <el-checkbox
                    v-model="allLevel"
                    label="全选"
                    @change="chooseAll('level')"
                    :indeterminate="
                      syslogReceiveForm.level.length > 0 &&
                      syslogReceiveForm.level.length < levelOptions.length
                    "
                  ></el-checkbox>
                  <el-checkbox-group
                    v-model="syslogReceiveForm.level"
                    @change="checkLevel"
                  >
                    <el-row>
                      <el-col
                        :span="6"
                        v-for="(item, index) in levelOptions"
                        :key="item"
                      >
                        <el-checkbox :label="index.toString()"
                          >{{ item }}
                        </el-checkbox>
                      </el-col>
                    </el-row>
                  </el-checkbox-group>
                </hite-form-item>
              </hite-row>
              <hite-row>
                <hite-form-item label="类型" prop="type">
                  <el-checkbox
                    v-model="allType"
                    label="全选"
                    @change="chooseAll('type')"
                    :indeterminate="
                      syslogReceiveForm.type.length > 0 &&
                      syslogReceiveForm.type.length < typeOptions.length
                    "
                  ></el-checkbox>
                  <el-checkbox-group
                    v-model="syslogReceiveForm.type"
                    @change="checkType"
                  >
                    <el-row>
                      <el-col
                        :span="6"
                        v-for="(item, index) in typeOptions"
                        :key="item"
                      >
                        <el-checkbox :label="index.toString()">{{
                          item
                        }}</el-checkbox>
                      </el-col>
                    </el-row>
                  </el-checkbox-group>
                </hite-form-item>
              </hite-row>
              <hite-row>
                <hite-form-item label="筛选条件" prop="conditions">
                  <conditionTableVue
                    @change="changeCondition"
                    :data="syslogReceiveForm.conditions"
                  />
                </hite-form-item>
              </hite-row>
            </hite-form>
          </hite-collapse-item>
        </hite-collapse>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="trapReceiveDialogLoading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="cancelTrapReceive"
          >取消</hite-button
        >
        <hite-button @click="confirmTrapReceive">保存</hite-button>
      </div>
    </hite-dialog>
    <!-- <hite-beeper
      type="websocket"
      topics="app_account_member"
      @beep="debounceUtil.call(refreshPage)"
    ></hite-beeper> -->
    <hite-beeper
      type="websocket"
      topics="app_account_change"
      @beep="debounceUtil.call(refreshPage)"
    ></hite-beeper>
    <hite-beeper
      v-if="isOpenBeeper"
      type="timer"
      :timeout="3"
      @beep="refreshPage"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.container {
  .main-wrapper {
    .main-content {
      .btn {
        height: 32px;
      }
      display: flex;
      flex-direction: column;
      .table-wrapper {
        margin-top: 10px;
        flex: 1;
        overflow: hidden;
      }
    }
  }
}

.logSetting-dialog {
  .dialog-wrapper {
    padding: 5px 8px;
    height: 700px;
    overflow: auto;
  }
}
</style>
