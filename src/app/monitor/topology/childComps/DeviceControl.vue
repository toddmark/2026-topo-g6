<template>
  <div>
    <!-- -->
    <hite-dialog
      :title="title"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="closeDialog"
    >
      <hite-collapse>
        <hite-collapse-item title="访问凭据" name="1">
          <el-tabs class="tabs" type="card" v-model="tabValue">
            <el-tab-pane
              v-for="item in ['ssh', 'telnet']"
              :key="item"
              :label="`${item === tabValue ? '✅' : ''}${item} 访问凭据`"
              :name="item"
            >
              <hite-form label-position="right" label-width="120px" ref="form">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="连接状态" key="status">
                      <el-link
                        :underline="false"
                        :type="getStatus(credentialData[item])"
                        v-if="credentialData[item].status === -1"
                        >断开</el-link
                      >
                      <el-link
                        :underline="false"
                        :type="getStatus(credentialData[item])"
                        v-if="credentialData[item].status === 1"
                        >连接</el-link
                      >
                      <el-link
                        :underline="false"
                        :type="getStatus(credentialData[item])"
                        v-if="credentialData[item].status === 0"
                        >未知</el-link
                      >
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item label=" ">
                      <hite-button
                        v-if="showSave"
                        type="primary"
                        @click="saveCredential"
                        >保存</hite-button
                      >
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="6">
                    <hite-form-item label="凭据标识" prop="name" key="name">
                      <hite-input
                        v-model="credentialData[item].name"
                        :disabled="true"
                      ></hite-input>
                      <div class="show-button">
                        <hite-button-group>
                          <el-tooltip
                            content="测试"
                            placement="bottom"
                            v-if="credentialData[item].id"
                          >
                            <hite-button
                              class="test-btn"
                              @click="
                                reconnect({
                                  id: model.resourceId,
                                  credentialId: credentialData[item].id,
                                  type: item,
                                })
                              "
                              icon="&#xe690;"
                            >
                            </hite-button>
                          </el-tooltip>
                          <el-tooltip content="替换" placement="bottom">
                            <hite-button
                              @click="
                                changeRule(
                                  credentialData[item].protocol || item,
                                  credentialData[item].id
                                )
                              "
                              icon="&#xe6aa;"
                            ></hite-button>
                          </el-tooltip>
                        </hite-button-group>
                      </div>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="6" v-if="credentialData[item].id">
                    <hite-form-item label="标记" prop="flag" key="flag">
                      <hite-select
                        v-model="credentialData[item].flag"
                        enum="system_flag"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="6" v-if="credentialData[item].id">
                    <hite-form-item
                      label="资源类型"
                      prop="resourceClass"
                      key="resourceClass"
                    >
                      <resource-meta
                        v-model="credentialData[item].resourceClass"
                        :root="''"
                        :disabled="true"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="6" v-if="credentialData[item].id">
                    <hite-form-item
                      label="协议类型"
                      prop="protocol"
                      key="protocol"
                    >
                      <hite-select
                        v-model="credentialData[item].protocol"
                        enum="monitor_credential_protocol"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="6">
                    <hite-form-item
                      label="用户名"
                      prop="parameters.username"
                      key="parameters.username"
                    >
                      <hite-input
                        v-model="credentialData[item].parameters.username"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col
                    :span="6"
                    v-if="
                      [
                        'ssh',
                        'jdbc',
                        'winrm',
                        'wmic',
                        'onvif',
                        'telnet',
                      ].includes(credentialData[item].protocol)
                    "
                  >
                    <hite-form-item
                      label="密码"
                      prop="parameters.password"
                      key="parameters.password"
                    >
                      <hite-input-password
                        v-if="
                          protocolInputType[
                            `${credentialData[item].protocol}Pwd`
                          ] === 'password'
                        "
                        v-model="credentialData[item].parameters.password"
                        readonly="readonly"
                        :ref="`${credentialData[item].protocol}-pwd`"
                      ></hite-input-password>
                      <hite-input
                        v-else
                        :type="
                          protocolInputType[
                            `${credentialData[item].protocol}Pwd`
                          ]
                        "
                        v-model="credentialData[item].parameters.password"
                        readonly="readonly"
                        :ref="`${credentialData[item].protocol}-pwd`"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col
                    :span="6"
                    v-if="
                      ['ssh', 'telnet'].includes(credentialData[item].protocol)
                    "
                  >
                    <hite-form-item
                      label="特权模式密码"
                      prop="parameters.enablePassword"
                      key="parameters.enablePassword"
                    >
                      <hite-input-password
                        v-if="
                          protocolInputType[
                            `${credentialData[item].protocol}EnablePwd`
                          ] === 'password'
                        "
                        v-model="credentialData[item].parameters.enablePassword"
                        readonly="readonly"
                        :ref="`${credentialData[item].protocol}-enablePassword`"
                      ></hite-input-password>
                      <hite-input
                        v-else
                        :type="
                          protocolInputType[
                            `${credentialData[item].protocol}EnablePwd`
                          ]
                        "
                        v-model="credentialData[item].parameters.enablePassword"
                        readonly="readonly"
                        :ref="`${credentialData[item].protocol}-enablePassword`"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="6">
                    <hite-form-item
                      label="端口"
                      prop="parameters.port"
                      key="parameters.port"
                    >
                      <hite-input
                        v-model="credentialData[item].parameters.port"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </hite-form>
            </el-tab-pane>
          </el-tabs>
        </hite-collapse-item>

        <hite-collapse-item title="设备管理" name="2">
          <el-tabs class="tabs" type="card" v-model="controlTab">
            <el-tab-pane
              :label="isCurrent('openPort', '开启端口')"
              class="control-tab"
              name="openPort"
            >
              <el-alert
                class="control-tip"
                title="开启交换机指定端口，请选择需要开启的交换机端口。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-form label-position="right" label-width="120px" ref="form">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="端口号" key="status">
                      <hite-select v-model="form.openPort" :options="ports" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </hite-form>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('closePort', '关闭端口')"
              class="control-tab"
              name="closePort"
            >
              <el-alert
                class="control-tip"
                title="关闭交换机指定端口，请选择需要关闭的交换机端口。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-form label-position="right" label-width="120px" ref="form">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="端口号" key="status">
                      <hite-select v-model="form.closePort" :options="ports" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </hite-form>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('openSTP', '开启STP')"
              class="control-tab"
              name="openSTP"
            >
              <el-alert
                class="control-tip"
                title="打开交换机指定端口的STP(生成树协议), 请选择需要开启的交换机端口。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-form label-position="right" label-width="120px" ref="form">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="端口号" key="status">
                      <hite-select v-model="form.openSTP" :options="ports" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </hite-form>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('closeSTP', '关闭STP')"
              name="closeSTP"
              class="control-tab"
            >
              <el-alert
                class="control-tip"
                title="关闭交换机指定端口的STP(生成树协议), 请选择需要关闭的交换机端口。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-form label-position="right" label-width="120px" ref="form">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="端口号" key="status">
                      <hite-select v-model="form.closeSTP" :options="ports" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </hite-form>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('portBindMac', 'MAC绑定')"
              name="portBindMac"
              class="control-tab"
            >
              <el-alert
                class="control-tip"
                title="将交换机指定端口绑定MAC地址，请选择需要开启的交换机端口，输入对应的MAC地址。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-static-table
                :config="portBindMacTable"
                :value="form.portBindMac"
              >
                <template v-slot:row="scope">
                  <hite-select
                    v-if="scope.column.name == 'portName'"
                    v-model="scope.row.portName"
                    :options="ports"
                  ></hite-select>

                  <hite-input
                    v-if="scope.column.name == 'bindMac'"
                    v-model="scope.row.bindMac"
                  ></hite-input>
                </template>
              </hite-static-table>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('configStaticRoute', '路由配置')"
              name="configStaticRoute"
              class="control-tab"
            >
              <el-alert
                class="control-tip"
                title="配置交换机的静态路由。"
                type="info"
                show-icon
              >
              </el-alert>

              <hite-static-table
                :config="configStaticRouteTable"
                :value="form.configStaticRoute"
              >
                <template v-slot:row="scope">
                  <hite-ip
                    v-if="scope.column.name == 'targetIp'"
                    v-model="scope.row.targetIp"
                  ></hite-ip>

                  <hite-ip
                    v-if="scope.column.name == 'mask'"
                    v-model="scope.row.mask"
                  ></hite-ip>

                  <hite-ip
                    v-if="scope.column.name == 'gateway'"
                    v-model="scope.row.gateway"
                  ></hite-ip>
                </template>
              </hite-static-table>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('syncNTP', '时钟同步')"
              name="syncNTP"
              class="control-tab"
            >
              <el-alert
                class="control-tip"
                title="配置交换机的时钟同步源，用于同步自身时钟。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-static-table :config="syncNTPTable" :value="form.syncNTP">
                <template v-slot:row="scope">
                  <hite-ip
                    style="width: 300px"
                    v-if="scope.column.name == 'ntpServerIp'"
                    v-model="scope.row.ntpServerIp"
                  ></hite-ip>
                </template>
              </hite-static-table>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('configTrap', 'Trap发送')"
              name="configTrap"
              class="control-tab"
            >
              <el-alert
                class="control-tip"
                title="配置交换机的Trap接收地址，所产生的SnmpTrap消息将发送到对应的IP。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-static-table
                :config="configTrapTable"
                :value="form.configTrap"
              >
                <template v-slot:row="scope">
                  <hite-ip style="width: 300px" v-if="scope.column.name === 'trapIp'" v-model="scope.row.trapIp" />
                  <hite-input style="width: 300px" v-if="scope.column.name === 'securityName'" v-model="scope.row.securityName" />
                </template>
              </hite-static-table>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('createUser', '添加管理账号')"
              name="createUser"
              class="control-tab"
            >
              <el-alert
                class="control-tip"
                title="为交换机添加管理账号。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-static-table
                :config="createUserTable"
                :value="form.createUser"
              >
                <template v-slot:row="scope">
                  <hite-input
                    style="width: 300px"
                    v-if="scope.column.name == 'username'"
                    v-model="scope.row.username"
                  ></hite-input>
                  <hite-input
                    style="width: 300px"
                    v-if="scope.column.name == 'password'"
                    v-model="scope.row.password"
                  ></hite-input>
                </template>
              </hite-static-table>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('configSNMP', '添加共同体名')"
              name="configSNMP"
              class="control-tab"
            >
              <el-alert
                class="control-tip"
                title="为交换机添加SNMP共同体名。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>

              <hite-static-table
                :config="configSNMPTable"
                :value="form.configSNMP"
              >
                <template v-slot:row="scope">
                  <hite-input
                    v-if="scope.column.name == 'community'"
                    v-model="scope.row.community"
                  />
                </template>
              </hite-static-table>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('qosControl', 'QOS转发')"
              name="qosControl"
              class="control-tab"
              v-if="this.model && this.model.resourceClass!=='hiscom'"
            >
              <el-alert
                class="control-tip"
                title="高级QOS,通过标记流量，进行优先级转发"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>
              <hite-static-table
                :config="qosControlTable"
                :value="form.qosControl"
              >
                <template v-slot:row="scope">
                  <hite-select
                    v-if="scope.column.name == 'portName'"
                    v-model="scope.row.portName"
                    :options="ports"
                  />
                  <hite-input
                    v-if="scope.column.name == 'limitType'"
                    v-model="scope.row.limitType"
                  ></hite-input>
                  <hite-input
                    v-if="scope.column.name == 'limitBandwidth'"
                    v-model="scope.row.limitBandwidth"
                  ></hite-input>
                </template>
              </hite-static-table>
            </el-tab-pane>

            <el-tab-pane
              :label="isCurrent('aclControl', 'ACL控制')"
              name="aclControl"
              class="control-tab"
              v-if="this.model && this.model.resourceClass!=='hiscom'"
            >
              <el-alert
                class="control-tip"
                title="定义基于源目IP，源目端口号的ACL控制策略。"
                type="info"
                show-icon
                :closable="false"
              >
              </el-alert>
              <hite-static-table
                :config="aclControlTable"
                :value="form.aclControl"
              >
                <template v-slot:row="scope">
                  <hite-select
                    v-if="scope.column.name == 'portName'"
                    v-model="scope.row.portName"
                    :options="ports"
                  ></hite-select>
                  <hite-input
                    v-if="scope.column.name == 'aclNum'"
                    v-model="scope.row.aclNum"
                  ></hite-input>
                  <hite-ip
                    v-if="scope.column.name == 'startIp'"
                    v-model="scope.row.startIp"
                  />
                  <hite-input
                    v-if="scope.column.name == 'startPort'"
                    v-model="scope.row.startPort"
                  ></hite-input>
                  <hite-ip
                    v-if="scope.column.name == 'targetIp'"
                    v-model="scope.row.targetIp"
                  />
                  <hite-input
                    v-if="scope.column.name == 'targetPort'"
                    v-model="scope.row.targetPort"
                  ></hite-input>
                </template>
              </hite-static-table>
            </el-tab-pane>
          </el-tabs>
        </hite-collapse-item>
      </hite-collapse>

      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialog">取消</hite-button>
        <hite-button :loading="btnLoading" @click="confirmDialog"
          >确认</hite-button
        >
      </div>
    </hite-dialog>
    <credential-select
      hidden
      ref="credentialSelect"
      :protocol="currentClick.protocol"
      style="height: 25px; margin-top: -8px"
      @select="onSelect"
    ></credential-select>
  </div>
</template>

<script>
import credentialService from "@/api/monitor/credentialService.js";
import toolService from "@/api/operation/toolService.js";
import resourceService from "@/api/cmdb/resourceService.js";

import resourceMeta from "@/app/components/meta/resource/index.vue";
import credentialSelect from "@/app/components/credential/select/index.vue";
import { getObject, getString } from "@/utils/index";

const initForm = {
  openPort: "",
  closePort: "",
  closeSTP: "",
  openSTP: "",
  portBindMac: [{ portName: "", bindMac: "" }],
  configStaticRoute: [{ targetIp: "", mask: "255.255.255.0", gateway: "" }],
  syncNTP: [{ ntpServerIp: "" }],
  configTrap: [{ trapIp: "",  securityName: ""}],
  createUser: [{ username: "", password: "" }],
  configSNMP: [{ community: "" }],
  qosControl: [{ portName: "", limitType: "", limitBandwidth: "" }],
  aclControl: [
    {
      aclNum: "",
      startIp: "",
      startPort: "",
      targetIp: "",
      targetPort: "",
      portName: "",
    },
  ],
};

export default {
  name: "HportalDeviceControl",

  components: {
    credentialSelect,
    resourceMeta,
  },

  data() {
    const dictionaryCache = this.$store.getters.dictionaryInfo;
    let options = dictionaryCache.monitor_credential_protocol.options;

    let set = {};
    let data = {};
    let protocolInputType = {};
    for (let option of options) {
      set[option.value] = true;
      data[option.value] = {};
      if (option.value === "snmp") {
        protocolInputType[`${option.value}Read`] = "password";
        protocolInputType[`${option.value}Write`] = "password";
        protocolInputType[`${option.value}PrivPass`] = "password";
        protocolInputType[`${option.value}AuthPass`] = "password";
      } else if (
        ["ssh", "jdbc", "wmic", "winrm", "onvif", "telnet"].includes(
          option.value
        )
      ) {
        protocolInputType[`${option.value}User`] = "password";
        protocolInputType[`${option.value}Pwd`] = "password";
        if (["ssh", "telnet"].includes(option.value)) {
          protocolInputType[`${option.value}EnablePwd`] = "password";
        }
      } else {
        protocolInputType[option.value] = "password";
      }
    }
    return {
      protocolInputType,
      visible: false,
      model: null,
      credentialData: { ssh: { parameters: {} }, telnet: { parameters: {}}, snmp: { parameters: {} } },
      currentClick: {},
      showSave: false,
      tabValue: "ssh",
      controlTab: "openPort",
      ports: [],
      btnLoading: false,
      form: JSON.parse(JSON.stringify(initForm)),
      portBindMacTable: {
        selectMode: false,
        columns: [
          {
            name: "portName",
            label: "端口号",
            type: "template",
            widthFixed: true,
          },
          {
            name: "bindMac",
            label: "MAC",
            type: "template",
            widthFixed: true,
          },
        ],
        operation: {
          width: 80,
          actions: [
            {
              label: "添加",
              icon: "el-icon-circle-plus-outline",
              act: (row, rowIndex) => this.addRow("portBindMac", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return index === 0;
              },
            },
            {
              label: "删除",
              icon: "el-icon-remove-outline",
              act: (row, rowIndex) =>
                this.minusRow("portBindMac", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return this.form.portBindMac.length > 1;
              },
            },
          ],
        },
      },

      configStaticRouteTable: {
        selectMode: false,
        columns: [
          {
            name: "targetIp",
            label: "目标IP",
            type: "template",
            widthFixed: true,
          },
          {
            name: "mask",
            label: "子网掩码",
            type: "template",
            widthFixed: true,
          },
          {
            name: "gateway",
            label: "下一跳IP",
            type: "template",
            widthFixed: true,
          },
        ],
        operation: {
          width: 80,
          actions: [
            {
              label: "添加",
              icon: "el-icon-circle-plus-outline",
              act: (row, rowIndex) =>
                this.addRow("configStaticRoute", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return index === 0;
              },
            },

            {
              label: "删除",
              icon: "el-icon-remove-outline",
              act: (row, rowIndex) =>
                this.minusRow("configStaticRoute", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return this.form.configStaticRoute.length > 1;
              },
            },
          ],
        },
      },

      syncNTPTable: {
        selectMode: false,
        columns: [
          {
            name: "ntpServerIp",
            label: "IP",
            type: "template",
            widthFixed: true,
          },
        ],

        // operation: {
        //   width: 80,
        //   actions: [
        //     {
        //       label: "添加",
        //       icon: "el-icon-circle-plus-outline",
        //       act: (row, rowIndex) => this.addRow("syncNTP", row, rowIndex),
        //       hide: true,
        //       immediate: true,
        //       validate: (row, index) => {
        //         return index === 0;
        //       },
        //     },

        //     {
        //       label: "删除",
        //       icon: "el-icon-remove-outline",
        //       act: (row, rowIndex) => this.minusRow("syncNTP", row, rowIndex),
        //       hide: true,
        //       immediate: true,
        //       validate: (row, index) => {
        //         return this.form.syncNTP.length > 1;
        //       },
        //     },
        //   ],
        // },
      },

      configTrapTable: {
        selectMode: false,
        columns: [
          {
            name: "trapIp",
            label: "IP",
            type: "template",
            widthFixed: true,
          },
          {
            name: "securityName",
            label: "读共同体名",
            type: "template",
            widthFixed: true,
          },
        ],

        operation: {
          width: 80,
          actions: [
            {
              label: "添加",
              icon: "el-icon-circle-plus-outline",
              act: (row, rowIndex) => this.addRow("configTrap", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return index === 0;
              },
            },

            {
              label: "删除",
              icon: "el-icon-remove-outline",
              act: (row, rowIndex) =>
                this.minusRow("configTrap", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return this.form.configTrap.length > 1;
              },
            },
          ],
        },
      },

      createUserTable: {
        selectMode: false,
        columns: [
          {
            name: "username",
            label: "账号名称",
            type: "template",
            widthFixed: true,
          },
          {
            name: "password",
            label: "账号密码",
            type: "template",
            widthFixed: true,
          },
        ],

        operation: {
          width: 80,
          actions: [
            {
              label: "添加",
              icon: "el-icon-circle-plus-outline",
              act: (row, rowIndex) => this.addRow("createUser", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return index === 0;
              },
            },

            {
              label: "删除",
              icon: "el-icon-remove-outline",
              act: (row, rowIndex) =>
                this.minusRow("createUser", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return this.form.createUser.length > 1;
              },
            },
          ],
        },
      },

      configSNMPTable: {
        selectMode: false,
        columns: [
          {
            name: "community",
            label: "用户名称",
            type: "template",
            widthFixed: true,
          },
        ],

        operation: {
          width: 80,
          actions: [
            {
              label: "添加",
              icon: "el-icon-circle-plus-outline",
              act: (row, rowIndex) => this.addRow("configSNMP", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return index === 0;
              },
            },

            {
              label: "删除",
              icon: "el-icon-remove-outline",
              act: (row, rowIndex) =>
                this.minusRow("configSNMP", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return this.form.configSNMP.length > 1;
              },
            },
          ],
        },
      },

      qosControlTable: {
        selectMode: false,
        columns: [
          {
            name: "portName",
            label: "端口号",
            type: "template",
            widthFixed: true,
          },
          {
            name: "limitType",
            label: "限制类型",
            type: "template",
            widthFixed: true,
          },
          {
            name: "limitBandwidth",
            label: "限制的带宽",
            type: "template",
            widthFixed: true,
          },
        ],

        operation: {
          width: 80,
          actions: [
            {
              label: "添加",
              icon: "el-icon-circle-plus-outline",
              act: (row, rowIndex) => this.addRow("qosControl", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return index === 0;
              },
            },

            {
              label: "删除",
              icon: "el-icon-remove-outline",
              act: (row, rowIndex) =>
                this.minusRow("qosControl", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return this.form.qosControl.length > 1;
              },
            },
          ],
        },
      },

      aclControlTable: {
        selectMode: false,
        columns: [
          {
            name: "portName",
            label: "端口号",
            type: "template",
            widthFixed: true,
          },
          {
            name: "aclNum",
            label: "ACL号",
            type: "template",
            widthFixed: true,
          },
          {
            name: "startIp",
            label: "起始IP",
            type: "template",
            widthFixed: true,
          },
          {
            name: "startPort",
            label: "起始端口号",
            type: "template",
            widthFixed: true,
          },
          {
            name: "targetIp",
            label: "目标",
            type: "template",
            widthFixed: true,
          },
          {
            name: "targetPort",
            label: "目标端口号",
            type: "template",
            widthFixed: true,
          },
        ],

        operation: {
          width: 80,
          actions: [
            {
              label: "添加",
              icon: "el-icon-circle-plus-outline",
              act: (row, rowIndex) => this.addRow("aclControl", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return index === 0;
              },
            },

            {
              label: "删除",
              icon: "el-icon-remove-outline",
              act: (row, rowIndex) =>
                this.minusRow("aclControl", row, rowIndex),
              hide: true,
              immediate: true,
              validate: (row, index) => {
                return this.form.aclControl.length > 1;
              },
            },
          ],
        },
      },
    };
  },

  computed: {
    title() {
      const model = getObject(this.model);
      const ip = getString(model.ip);
      return `设备管控${ip}`;
    },
  },

  mounted() {},

  methods: {
    getStatus(item) {
      if (item != null) {
        if (item.status === 1) {
          return "success";
        } else if (item.status === -1) {
          return "error";
        } else if (item.status === 0) {
          return "info";
        }
      }
      return "info";
    },
    showDialog(model) {
      this.visible = true;
      this.model = model;
      this.getCredential();
      this.getPorts();
      this.form = JSON.parse(JSON.stringify(initForm));
      this.tabValue = "ssh";
      this.controlTab = "openPort";
    },

    getCredential() {
      credentialService
        .getResourceCredential(this.model.resourceId)
        .then((res) => {
          if (res.data) {
            const { ssh, telnet, snmp } = res.data;
            if (ssh) {
              this.credentialData.ssh = {
                ...this.credentialData.ssh,
                ...ssh,
              };
            }
            if (telnet) {
              this.credentialData.telnet = {
                ...this.credentialData.telnet,
                ...telnet,
              };
            }
            if (snmp) {
              this.credentialData.snmp = {
                ...this.credentialData.snmp,
                ...snmp,
              };
            }
            ["ssh", "telnet", "snmp"].forEach((key) => {
              if (this.credentialData[key].credential) {
                credentialService
                  .get(this.credentialData[key].credential)
                  .then((res) => {
                    if (res.status === 200) {
                      // this.form = res.data ? res.data : {};
                      this.credentialData[key] = {
                        ...this.credentialData[key],
                        ...res.data,
                      };
                      if(key==='snmp'){
                        this.form.configTrap.forEach(row => row.securityName = this.credentialData?.snmp?.parameters?.communityRead || 'public')
                      }
                    } else {
                      // this.$message.error(res.message);
                      this.$errorTip(res.message);
                    }
                  });
              }
            });
          }
        });
    },

    confirmDialog() {
      const { parameters } = this.credentialData[this.tabValue];
      const { username, password, port, enablePassword } = parameters;
      const params = {
        resourceId: this.model.resourceId,
        shellType: this.tabValue,
        operate: this.controlTab,
        username,
        password,
        port,
      };

      let validateMac = true;

      if (enablePassword) {
        params.privilegePassword = enablePassword;
      }

      if (
        ["openPort", "closePort", "closeSTP", "openSTP"].includes(
          this.controlTab
        )
      ) {
        params.params = [
          {
            portName: this.formatPortName(this.form[this.controlTab]),
          },
        ];
      } else {
        params.params = JSON.parse(
          JSON.stringify(this.form[`${this.controlTab}`])
        );
        if (
          ["portBindMac", "aclControl", "qosControl"].includes(this.controlTab)
        ) {
          params.params = params.params.map((portItem) => {
            if (this.controlTab === "portBindMac") {
              portItem.vlan = this.ports.filter(
                (item) => portItem.portName === item.name
              )[0].vlan;
              const regMac = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
              // if (!regMac.test(portItem.bindMac)) {
              //   validateMac = false;
              // }
            }
            portItem.portName = this.formatPortName(portItem.portName);
            return portItem;
          });
        }
      }

      // if (!validateMac) {
      //   this.$errorTip("MAC 地址不合法！");
      //   return;
      // }

      this.btnLoading = true;
      resourceService.securityConfig(params).then((res) => {
        this.btnLoading = false;
        if (res.data) {
          this.$success(res.message);
        } else {
          this.$errorTip(res.message);
        }
      });
    },

    formatPortName(str) {
      if (!str) {
        return "";
      }
      let name = str;
      if (name.includes("Module")) {
        name = str.split("-");
        name = name[0];
        name = name.split("Port:");
        name[0] = name[0].replace("Module:", "");
        name = parseInt(name[0]) + "/" + parseInt(name[1]);
      } else {
      }
      return name;
    },

    closeDialog() {
      this.visible = false;
      this.credentialData = {
        ssh: { parameters: {} },
        telnet: { parameters: {} },
      };
    },

    reconnect({ id, credentialId, type }) {
      this.credentialData[type].status = 0;

      toolService
        .testConnection(id, credentialId)
        .then((res) => {
          if (res.status == 200) {
            if (res.data === true) {
              // this.test.result = 1;
              // this.test.message = "";
            } else {
              // this.test.result = -1;
              // this.test.message = "测试失败";
            }

            if (res.data.connect) {
              this.$success({
                dangerouslyUseHTMLString: true,
                message: res.message,
              });
              this.credentialData[type].status = 1;
            }
          } else {
            // this.test.message = "测试失败:" + res.message;
            // this.test.result = -1;
            this.credentialData[type].status = -1;
            this.$errorTip(res.message);
          }
        })
        .catch((err) => {
          console.warn("🚀 ~ reconnect ~ err:", err);
          this.$errorTip("测试失败");
          // this.test.result = -1;
          // this.test.message = "测试失败";
        });
    },

    changeRule(protocol, id) {
      this.currentClick = {
        protocol,
        id,
      };
      this.$refs["credentialSelect"].openSelect();
    },

    onSelect(item) {
      this.credentialData[this.currentClick.protocol] = {
        ...item,
        status: 0,
        resourceId: this.model.resourceId,
      };
      this.showSave = true;
    },

    saveCredential() {
      credentialService
        .setResourceCredential(this.model.resourceId, this.credentialData)
        .then((res) => {
          if (res.status === 200) {
            this.showSave = false;
            this.$success(res.message);
          }
        });
    },

    getPorts() {
      resourceService
        .getResourceById(this.model.resourceId, "ports")
        .then((res) => {
          if (res.data) {
            this.ports = res.data.ports.filter(
              (item) => item.type != "逻辑端口"
            );
          }
        });
    },

    isCurrent(field, label) {
      return this.controlTab === field ? `✅ ${label}` : label;
    },

    addRow(type, row, rowIndex) {
      switch (type) {
        case "portBindMac":
          this.form.portBindMac.push({ portName: "", bindMac: "" });
          break;

        case "configStaticRoute":
          this.form.configStaticRoute.push({
            targetIp: "",
            mask: "",
            gateway: "",
          });
          break;

        case "syncNTP":
          this.form.syncNTP.push({ ntpServerIp: "" });
          break;

        case "configTrap":
          this.form.configTrap.push({ trapIp: "",securityName: this.credentialData?.snmp?.parameters?.communityRead || 'public' });
          break;

        case "createUser":
          this.form.createUser.push({ username: "", password: "" });
          break;

        case "configSNMP":
          this.form.configSNMP.push({ community: "" });
          break;

        case "qosControl":
          this.form.qosControl.push({
            portName: "",
            limitType: "",
            limitBandwidth: "",
          });
          break;

        case "aclControl":
          this.form.aclControl.push({
            aclNum: "",
            startIp: "",
            startPort: "",
            targetIp: "",
            targetPort: "",
            portName: "",
          });
          break;
      }
    },

    minusRow(type, row, rowIndex) {
      this.form[type].splice(rowIndex, 1);
    },
  },
};
</script>

<style lang="scss" scoped>
.show-button {
  position: absolute;
  right: 2px;
  top: 2px;
  cursor: pointer;
}
::v-deep .el-tabs__nav-next,
::v-deep .el-tabs__nav-prev {
  line-height: 32px;
}

.control {
  &-tab {
    padding: 4px 8px;
    .control-tip {
      margin-bottom: 10px;
      background: var(--el-collapse-item__header-bg);
    }
  }
}
.tabs {
  margin-top: 20px;
}
</style>
