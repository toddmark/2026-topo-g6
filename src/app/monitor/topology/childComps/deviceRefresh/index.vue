<template>
  <div>
    <hite-dialog
      title="设备刷新"
      :visible.sync="visible"
      width="80%"
      top="10vh"
      @close="closeDialog"
    >
      <hite-form
        :model="form"
        label-position="right"
        label-width="140px"
        ref="form"
        class="content-form"
      >
        <hite-collapse :value="collapseValue">
          <hite-collapse-item
            title="基本信息"
            name="1"
            class="collapse-item-content"
          >
            <hite-row class="content">
              <hite-col :span="12">
                <hite-form-item label="资源名称">
                  <el-input v-model="form.resourceName" readonly />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="资源类型">
                  <el-input v-model="form.resourceType" readonly />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="管理IP">
                  <ip-picker
                    v-if="visible"
                    v-model="form.manageIP"
                    :readonlys="[true, true, true, true]"
                    need-fetch-sampling
                    @resource-change="ipPickerResourceChange"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="MAC地址">
                  <el-input v-model="form.MACaddress" readonly />
                </hite-form-item>
              </hite-col>
              <hite-col :span="8" :gutter="20">
                <hite-form-item label="链路识别" key="discoverLink">
                  <hite-checkbox
                    class="link-switch"
                    v-model="form.discoverLink"
                    :trueLabel="1"
                    :falseLabel="0"
                    @change="handleDiscoverLinkChange"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="8" :gutter="20">
                <hite-form-item
                  label="终端链路"
                  prop="terminalLink"
                  key="terminalLink"
                >
                  <hite-checkbox
                    class="link-switch"
                    v-model="form.terminalLink"
                    :trueLabel="1"
                    :falseLabel="0"
                    :disabled="terminalLinkDisabled"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="8" :gutter="20">
                <hite-form-item
                  label="profinet扫描"
                  prop="profinetScan"
                  key="profinetScan"
                >
                  <hite-checkbox
                    class="link-switch"
                    v-model="form.profinetScan"
                    :trueLabel="1"
                    :falseLabel="0"
                  />
                </hite-form-item>
              </hite-col>
              <hite-col :span="24">
                <hite-form-item label="采集器名称">
                  <samplingSelect
                    class="float-collect"
                    v-model="form.collectorId"
                  ></samplingSelect>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </hite-collapse-item>
          <hite-collapse-item
            :key="index"
            v-for="(item, index) in options"
            :title="`${item.value} 访问凭据`"
            :name="item.value"
            :style="`display: ${showTab(item.value)}`"
          >
            <main class="content">
              <hite-row>
                <hite-col :span="12" v-if="data[item.value].id">
                  <hite-form-item label="连接状态" key="status">
                    <el-link
                      :underline="false"
                      :type="getStatus(data[item.value])"
                      v-if="data[item.value].status === -1"
                      >断开</el-link
                    >
                    <el-link
                      :underline="false"
                      :type="getStatus(data[item.value])"
                      v-if="data[item.value].status === 1"
                      >连接</el-link
                    >
                    <el-link
                      :underline="false"
                      :type="getStatus(data[item.value])"
                      v-if="data[item.value].status === 0"
                      >未知</el-link
                    >
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="data[item.value].id">
                  <hite-form-item label=" " key="status"> </hite-form-item>
                </hite-col>

                <hite-col :span="12">
                  <hite-form-item label="凭据标识" key="name">
                    <hite-input
                      v-model="data[item.value].name"
                      :disabled="true"
                    ></hite-input>
                    <div class="show-button">
                      <hite-button-group>
                        <el-tooltip content="测试" placement="bottom">
                          <hite-button
                            class="test-btn"
                            v-if="data[item.value].id"
                            @click="
                              reconnect({
                                id: mode.id,
                                credentialId: data[item.value].id,
                                type: item.value,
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
                                data[item.value].protocol || item.value,
                                data[item.value].id
                              )
                            "
                            icon="&#xe6aa;"
                          ></hite-button>
                        </el-tooltip>
                      </hite-button-group>
                    </div>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="data[item.value].id">
                  <hite-form-item label="标记" key="flag">
                    <hite-select
                      v-model="data[item.value].flag"
                      enum="system_flag"
                      :disabled="true"
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="data[item.value].id">
                  <hite-form-item label="资源类型" key="resourceClass">
                    <resource-meta
                      v-model="data[item.value].resourceClass"
                      :root="''"
                      :disabled="true"
                    ></resource-meta>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="data[item.value].id">
                  <hite-form-item label="协议类型" key="protocol">
                    <hite-select
                      v-model="data[item.value].protocol"
                      enum="monitor_credential_protocol"
                      :disabled="true"
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
                <template
                  v-if="
                    isSnmpV3(item) ||
                    [
                      'ssh',
                      'jdbc',
                      'winrm',
                      'wmic',
                      'onvif',
                      'telnet',
                      'mongodb',
                      'http',
                      'jedis',
                      'jmx',
                      'mqtt',
                      'jdbc',
                      'ipmi',
                    ].includes(data[item.value].protocol)
                  "
                >
                  <hite-col :span="12">
                    <hite-form-item label="用户名" key="parameters.username">
                      <hite-input
                        v-model="data[item.value].parameters.username"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col
                    :span="12"
                    v-if="
                      [
                        'ssh',
                        'jdbc',
                        'winrm',
                        'wmic',
                        'onvif',
                        'telnet',
                        'mongodb',
                        'http',
                        'jedis',
                        'jmx',
                        'mqtt',
                        'jdbc',
                        'ipmi',
                      ].includes(data[item.value].protocol)
                    "
                  >
                    <hite-form-item label="密码" key="parameters.password">
                      <hite-input-password
                        v-if="
                          protocolInputType[
                            `${data[item.value].protocol}Pwd`
                          ] === 'password'
                        "
                        v-model="data[item.value].parameters.password"
                        readonly="readonly"
                        placeholder=""
                        :ref="`${data[item.value].protocol}-pwd`"
                      ></hite-input-password>
                      <hite-input
                        v-else
                        :type="
                          protocolInputType[`${data[item.value].protocol}Pwd`]
                        "
                        v-model="data[item.value].parameters.password"
                        readonly="readonly"
                        placeholder=""
                        :ref="`${data[item.value].protocol}-pwd`"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12" v-else>
                    <hite-form-item label="安全级别" key="parameters.security">
                      <hite-select
                        v-model="data[item.value].parameters.security"
                        :options="[
                          {
                            label: 'authNoPriv',
                            value: 2,
                          },
                          {
                            label: 'authPriv',
                            value: 3,
                          },
                        ]"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col
                    v-if="
                      [
                        'winrm',
                        'mongodb',
                        'http',
                        'jedis',
                        'jmx',
                        'mqtt',
                        'jdbc',
                      ].includes(data[item.value].protocol)
                    "
                    :span="12"
                  >
                    <hite-form-item label="端口" key="parameters.port">
                      <hite-input
                        v-model="data[item.value].parameters.port"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </template>

                <hite-col
                  :span="12"
                  v-if="['jdbc', 'mongodb'].includes(data[item.value].protocol)"
                  key="database"
                >
                  <hite-form-item label="数据库" key="parameters.database">
                    <hite-input
                      v-model="data[item.value].parameters.database"
                      maxlength="50"
                      placeholder=""
                      readonly="readonly"
                    />
                  </hite-form-item>
                </hite-col>
                <hite-col
                  :span="12"
                  v-if="data[item.value].protocol === 'jdbc'"
                  key="jdbcResource"
                >
                  <hite-form-item label="数据库类型" key="parameters.resource">
                    <hite-select
                      v-model="data[item.value].parameters.resource"
                      enum="credential_jdbc_type"
                      disabled
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
                <hite-col
                  :span="12"
                  v-if="data[item.value].protocol === 'http'"
                  key="httpResource"
                >
                  <hite-form-item label="资源类型" key="parameters.resource">
                    <hite-select
                      v-model="data[item.value].parameters.resource"
                      enum="credential_http_type"
                      disabled
                    ></hite-select>
                  </hite-form-item>
                </hite-col>

                <template v-if="isSnmpV3(item)">
                  <hite-col :span="12">
                    <hite-form-item label="认证协议" key="parameters.authType">
                      <hite-select
                        v-model="data[item.value].parameters.authType"
                        :options="[
                          {
                            label: 'SHA',
                            value: 0,
                          },
                          {
                            label: 'MD5',
                            value: 1,
                          },
                          {
                            label: 'SHA256',
                            value: 2,
                          },
                        ]"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="认证密码" key="parameters.authPass">
                      <hite-input-password
                        v-if="
                          protocolInputType[
                            `${data[item.value].protocol}AuthPass`
                          ] === 'password'
                        "
                        v-model="data[item.value].parameters.authPass"
                        maxlength="255"
                        readonly="readonly"
                        :ref="`${data[item.value].protocol}-authPass`"
                      ></hite-input-password>
                      <hite-input
                        v-else
                        v-model="data[item.value].parameters.authPass"
                        maxlength="255"
                        readonly="readonly"
                        :type="
                          protocolInputType[
                            `${data[item.value].protocol}AuthPass`
                          ]
                        "
                        :ref="`${data[item.value].protocol}-authPass`"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </template>
                <template
                  v-if="
                    isSnmpV3(item) && data[item.value].parameters.security == 3
                  "
                >
                  <hite-col :span="12">
                    <hite-form-item label="加密协议" key="parameters.privType">
                      <hite-select
                        v-model="data[item.value].parameters.privType"
                        :options="[
                          {
                            label: 'DES',
                            value: 0,
                          },
                          {
                            label: 'DESEDE',
                            value: 1,
                          },
                          {
                            label: 'AES128',
                            value: 2,
                          },
                          {
                            label: 'AES192',
                            value: 3,
                          },
                          {
                            label: 'AES256',
                            value: 4,
                          },
                        ]"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="加密密码" key="parameters.privPass">
                      <hite-input-password
                        v-if="
                          protocolInputType[
                            `${data[item.value].protocol}PrivPass`
                          ] === 'password'
                        "
                        v-model="data[item.value].parameters.privPass"
                        maxlength="255"
                        readonly="readonly"
                        :ref="`${data[item.value].protocol}-privPass`"
                      ></hite-input-password>
                      <hite-input
                        v-else
                        v-model="data[item.value].parameters.privPass"
                        maxlength="255"
                        readonly="readonly"
                        :type="
                          protocolInputType[
                            `${data[item.value].protocol}PrivPass`
                          ]
                        "
                        :ref="`${data[item.value].protocol}-privPass`"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </template>
                <template
                  v-if="
                    ['ssh', 'telnet'].includes(data[item.value].protocol) ||
                    isSnmpV1OrV2(item) ||
                    isSnmpV3(item)
                  "
                >
                  <!-- <hite-col :span="12" v-if="data[item.value].protocol === 'snmp'">
                      <hite-form-item label="共同体名" prop="parameters.community" key="parameters.community">
                        <hite-input
                          v-model="data[item.value].parameters.community"
                          maxlength="50" readonly="readonly"
                        ></hite-input>
                      </hite-form-item>
                    </hite-col> -->
                  <hite-col :span="12" v-if="isSnmpV1OrV2(item)">
                    <hite-form-item
                      label="读共同体名"
                      key="parameters.communityRead"
                    >
                      <hite-input-password
                        v-if="
                          protocolInputType[
                            `${data[item.value].protocol}Read`
                          ] === 'password'
                        "
                        v-model="data[item.value].parameters.communityRead"
                        maxlength="50"
                        readonly="readonly"
                        ref="snmpRef"
                      ></hite-input-password>
                      <hite-input
                        v-else
                        :type="
                          protocolInputType[`${data[item.value].protocol}Read`]
                        "
                        v-model="data[item.value].parameters.communityRead"
                        maxlength="50"
                        readonly="readonly"
                        ref="snmpRef"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col
                    :span="12"
                    v-if="data[item.value].protocol === 'snmp'"
                  >
                    <hite-form-item
                      label="协议版本"
                      key="parameters.snmpVersion"
                    >
                      <hite-select
                        v-model="data[item.value].parameters.snmpVersion"
                        :options="snmp2SnmpVersion"
                        :disabled="true"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="isSnmpV1OrV2(item)">
                    <hite-form-item
                      label="写共同体名"
                      key="parameters.communityWrite"
                    >
                      <hite-input-password
                        v-if="
                          protocolInputType[
                            `${data[item.value].protocol}Write`
                          ] === 'password'
                        "
                        v-model="data[item.value].parameters.communityWrite"
                        maxlength="50"
                        readonly="readonly"
                        ref="snmpWriteRef"
                      ></hite-input-password>
                      <hite-input
                        v-else
                        v-model="data[item.value].parameters.communityWrite"
                        maxlength="50"
                        readonly="readonly"
                        ref="snmpWriteRef"
                        :type="
                          protocolInputType[`${data[item.value].protocol}Write`]
                        "
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="端口" key="parameters.port">
                      <hite-input
                        v-model="data[item.value].parameters.port"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item
                      label="特权模式密码"
                      key="parameters.enablePassword"
                    >
                      <hite-input-password
                        v-model="data[item.value].parameters.enablePassword"
                        placeholder=""
                        maxlength="255"
                        readonly="readonly"
                      ></hite-input-password>
                    </hite-form-item>
                  </hite-col>
                </template>

                <template v-if="data[item.value].protocol === 'opcua'">
                  <hite-col :span="12">
                    <hite-form-item label="端口" key="parameters.port">
                      <el-input-number
                        v-model="data[item.value].parameters.port"
                        :min="1"
                        :max="8000"
                        :controls="false"
                        placeholder=""
                        disabled
                        style="width: 100%"
                      />
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item
                      label="安全策略"
                      key="parameters.opcuaSecurityPolicy"
                    >
                      <hite-select
                        v-model="
                          data[item.value].parameters.opcuaSecurityPolicy
                        "
                        :options="opcuaSecurityPolicies"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item
                      label="消息安全模式"
                      key="parameters.opcuaMessageSecurityMode"
                    >
                      <hite-select
                        v-model="
                          data[item.value].parameters.opcuaMessageSecurityMode
                        "
                        :options="opcuaMessageSecurityModes"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item
                      label="认证方式"
                      key="parameters.opcuaAuthType"
                    >
                      <hite-select
                        v-model="data[item.value].parameters.opcuaAuthType"
                        :options="opcuaAuthTypes"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col
                    :span="12"
                    v-if="data[item.value].parameters.opcuaAuthType == 2"
                  >
                    <hite-form-item label="用户名" key="parameters.username">
                      <hite-input
                        v-model="data[item.value].parameters.username"
                        placeholder=""
                        maxlength="50"
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col
                    :span="12"
                    v-if="data[item.value].parameters.opcuaAuthType == 2"
                  >
                    <hite-form-item label="密码" key="parameters.password">
                      <hite-input-password
                        v-model="data[item.value].parameters.password"
                        placeholder=""
                        maxlength="255"
                        readonly
                      ></hite-input-password>
                    </hite-form-item>
                  </hite-col>
                </template>
                <hite-col :span="24" v-if="data[item.value].id">
                  <hite-form-item label="描述" key="description">
                    <hite-input
                      v-model="data[item.value].description"
                      type="textarea"
                      :rows="3"
                      readonly="readonly"
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
              </hite-row>
            </main>
          </hite-collapse-item>
        </hite-collapse>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialog">取消</hite-button>
        <hite-button :disabled="saveLoading" @click="confirmDialog">执行</hite-button>
      </div>
      <credential-select
        hidden
        ref="credentialSelect"
        :protocol="currentClick.protocol"
        style="height: 25px; margin-top: -8px"
        @select="onSelect"
      ></credential-select>
    </hite-dialog>
    <result-dialog
      v-if="resultCfg.visible"
      :visible="resultCfg.visible"
      :id="resultCfg.id"
      @close="closeResultDialog"
    ></result-dialog>
  </div>
</template>

<script>
import { getObject } from "@/utils/index";
import discoveryService from "@/api/discovery/discover.js";
import credentialService from "@/api/monitor/credentialService.js";
import credentialSelect from "@/app/components/credential/select/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import toolService from "@/api/operation/toolService.js";
import {
  snmp2SnmpVersion,
  opcuaSecurityPolicies,
  opcuaMessageSecurityModes,
  opcuaAuthTypes,
} from "@/components/hite/credential/utils/config.js";
import SamplingSelect from "@/app/components/sampling-select/index.vue";
import ResultDialog from "@/app/components/discover/resultDialog/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { getResultCfg } from "./utils/config";
import Util from "./util";

const onlyProtocol = [
  "snmp",
  "ssh",
  "telnet",
  "ipmi",
  "onvif",
  "jedis",
  "jdbc",
  "jmx",
  "http",
];

export default {
  name: "DeviceRefresh",

  components: {
    resourceMeta,
    credentialSelect,
    SamplingSelect,
    ResultDialog,
    ipPicker,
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
        [
          "ssh",
          "jdbc",
          "wmic",
          "winrm",
          "onvif",
          "telnet",
          "mongodb",
          "http",
          "jedis",
          "jmx",
          "mqtt",
          "jdbc",
          "ipmi",
        ].includes(option.value)
      ) {
        protocolInputType[`${option.value}User`] = "password";
        protocolInputType[`${option.value}Pwd`] = "password";
      } else {
        protocolInputType[option.value] = "password";
      }
    }
    // // 排个序
    let tempOptions = JSON.parse(JSON.stringify(options));
    let sshItem = tempOptions.findIndex((item) => item.value === "ssh");
    if (sshItem > -1) {
      const sshIndex = sshItem;
      sshItem = tempOptions.slice(sshItem, sshItem + 1);
      tempOptions.splice(sshIndex, 1);
    }
    let telnetItem = tempOptions.findIndex((item) => item.value === "telnet");
    if (telnetItem > -1) {
      const telnetIndex = telnetItem;
      telnetItem = tempOptions.slice(telnetItem, telnetItem + 1);
      tempOptions.splice(telnetIndex, 1);
    }

    options = [...sshItem, ...telnetItem, ...tempOptions];

    // 这个页面只需要 snmp ssh telnet, "ipmi", "onvif" 所以过滤一下
    let newOptions = onlyProtocol.map((item) => {
      return options.find((optionItem) => optionItem.value === item);
    });

    return {
      options: newOptions,
      snmp2SnmpVersion,
      opcuaSecurityPolicies,
      opcuaMessageSecurityModes,
      opcuaAuthTypes,
      form: {
        resourceName: "",
        resourceType: "",
        manageIP: "",
        MACaddress: "",
        discoverLink: 1,
        terminalLink: 1,
        profinetScan: 0,
      },
      visible: false,
      set: set,
      data: data,
      currentClick: {},
      resultCfg: getResultCfg(),
      protocolInputType,
      mode: { id: 16 },
      checkList: ["snmp", "ssh", "telnet"],
      collapseValue: ["1"],
      saveLoading: false,
    };
  },

  computed: {
    terminalLinkDisabled() {
      const isDiscoverLinkClosed = this.form.discoverLink == 0;
      return isDiscoverLinkClosed;
    },
  },

  created() {},

  methods: {
    showTab(type) {
      return this.checkList.includes(type) ? "block;" : "none";
    },

    getCredential() {
      credentialService
        .getResourceCredential(this.mode.id)
        .then((res) => {
          if (res.status == 200) {
            if (res.data != null) {
              let len = res.data.length;
              let needClear = [...onlyProtocol];
              this.collapseValue = ["1"]
              for (let key in res.data) {
                this.collapseValue.push(key)
                needClear = needClear.filter((item) => {
                  return item !== key;
                });
                this.$set(this.set, key, true);
                this.$set(this.data, key, { ...res.data[key], parameters: {} });
                // if (res.data[key].id) {
                //   this.checkList.push(key);
                // }
                const credentialObj = res.data[key];
                credentialService.get(credentialObj.credential).then((res) => {
                  len--;
                  if (res.status === 200) {
                    // this.form = res.data ? res.data : {};
                    this.$set(this.data, key, {
                      ...this.data[key],
                      ...res.data,
                    });
                  } else {
                    // this.$message.error(res.message);
                    this.$errorTip(res.message);
                  }
                  if (len === 0) {
                    this.finishInitData = true;
                  }
                });
              }
              needClear.forEach((item) => {
                this.data[item] = {};
              });
            } else {
              this.finishInitData = true;
            }
          } else {
            this.finishInitData = true;
          }
        })
        .catch((err) => {});
    },
    getReqCredentialList() {
      const credentialList = Object.keys(this.data).reduce(
        (list, protocolName) => {
          const protocol = this.data[protocolName];

          if (protocol.id != null) {
            list.push(protocol.id);
          }

          return list;
        },
        []
      );

      return credentialList;
    },
    openResultDialog({ id }) {
      this.resultCfg.visible = true;
      this.resultCfg.id = id;
    },
    closeResultDialog() {
      this.resultCfg = getResultCfg();
      this.$emit("refreshTopo");
      this.closeDialog();

      const { path } = this.$route;
      this.$updateVisitedView({
        path,
        subTitle: "",
      });
    },
    confirmDialog() {
      const params = {
        label: this.form.resourceName,
        ipRanges: [this.form.manageIP],
        method: "refresh",
        meta: "custom",
        metaClasses: [this.form.metaClass],
        mode: "res_comp",
        importMode: "auto",
        samplingAppId: this.form.collectorId,
        discoverLink: this.form.discoverLink,
        terminalLink: this.form.terminalLink,
        profinetScan: this.form.profinetScan,
        credentialList: this.getReqCredentialList(),
      };

      // 使用 reduce 方法模拟 groupBy
      const groupedData = Object.values(this.data).reduce((acc, item) => {
        if (item.id != null) {
          if (item.id) {
            acc.push(item.id);
          }
        }
        return acc;
      }, []);
      let checkData = false;

      if (groupedData.length === 0) {
        checkData = true;
        if (this.form.metaClass === "siemensplc" && this.form.profinetScan === 1) {
          checkData = false;
        }
      }

      if (checkData) {
        this.$errorTip("请至少选择一种协议");
        return;
      }

      this.saveLoading = true;
      discoveryService
        .start(params)
        .then((res) => {
          this.saveLoading = false;
          if (res.status == 200) {
            if (res.data != null) {
              this.visible = false;
              this.openResultDialog({ id: res.data });
              // this.$toPage({
              //   name: "discoveryRecordDetail",
              //   params: { id: res.data },
              // });
            }
          } else {
            Util.MessageBox(this, "fail", res.message);
          }
        })
        .catch((err) => {
          this.saveLoading = false;
          Util.MessageBox(this, "fail", err);
        });
    },

    closeDialog() {
      this.visible = false;
    },

    showDialog(model) {
      if (!model?.config?.resourceInfo) {
        this.$errorTip("资源信息丢失");
        return;
      }

      const { ip, label, mac, metaClass } = model.config.resourceInfo;
      this.form.resourceType = this.__getMetaLabel(
        model.config.resourceInfo.metaClass
      );

      this.mode.id = model.resourceId;
      this.form.resourceName = label;
      this.form.manageIP = ip;
      this.form.MACaddress = mac;
      this.form.metaClass = metaClass;

      const isPlc = this.__isMeta(metaClass, "plc");

      // plc资源刷新时，开启profinet扫描
      if (isPlc) {
        this.form.profinetScan = 1;
      } else {
        this.form.profinetScan = 0;
      }

      if (this.form.metaClass === "bmc") {
        this.checkList = ["snmp", "ssh", "telnet", "ipmi"];
      } else if (this.__isMeta(this.form.metaClass, "webcam")) {
        this.checkList = ["snmp", "ssh", "telnet", "onvif"];
      } else if (
        ["database", "middleware"].some((cls) =>
          this.__isMeta(this.form.metaClass, cls)
        )
      ) {
        this.checkList = [
          "snmp",
          "ssh",
          "telnet",
          "jedis",
          "jdbc",
          "jmx",
          "http",
        ];
      } else {
        this.checkList = ["snmp", "ssh", "telnet"];
      }
      this.getCredential();
      this.visible = true;
    },

    ipPickerResourceChange({ sampling }) {
      if (sampling) {
        this.form.collectorId = sampling.appId;
      }
    },

    isSnmp({ value }) {
      const { data } = this;
      const ifSnmp = data[value].protocol === "snmp";

      return ifSnmp;
    },

    isSnmpV1OrV2({ value }) {
      const { data } = this;

      return (
        this.isSnmp({ value }) && data[value].parameters.snmpVersion === "2c"
      );
    },

    isSnmpV3({ value }) {
      const { data } = this;
      return (
        this.isSnmp({ value }) && data[value].parameters.snmpVersion === "3"
      );
    },

    changeRule(protocol, id) {
      this.currentClick = {
        protocol,
        id,
      };
      this.$refs["credentialSelect"].openSelect();
    },

    onSelect(item) {
      this.$set(this.data, item.protocol, {
        ...item,
        status: 0,
        resourceId: this.id,
      });

      // this.options.map((item) => {
      //   this.data[item.value].name = item.name;
      // });

      // this.$emit("dirty");
    },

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

    handleDiscoverLinkChange() {
      if (this.form.discoverLink == 0) {
        this.form.terminalLink = 0;
      }
    },

    reconnect(...args) {
      this.reconnectOnView(...args);
    },

    reconnectOnView({ id, credentialId, type }) {
      this.data[type].status = 0;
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

            let message = `${type}连接测试成功`;

            if (this.isSnmp({ value: type })) {
              const data = getObject(res.data);
              const { read, write } = data;

              if (read) {
                message = "SNMP读测试：成功";
              } else {
                message = "SNMP读测试：失败";
              }

              if (write) {
                message += "<br/><br/> SNMP写测试：成功";
              } else {
                message += "<br/><br/> SNMP写测试：失败";
              }

              let allSuccess = true;
              let allFail = true;

              [write, read].forEach((result) => {
                allSuccess = allSuccess && result;
                allFail = allFail && !result;
              });

              const options = { dangerouslyUseHTMLString: true, message };

              if (allSuccess) {
                this.$success(options);
                this.data[type].status = 1;
              } else if (allFail) {
                this.$error(options);
                this.data[type].status = -1;
              } else {
                this.$message.warning(options);
                this.data[type].status = 1;
              }
            } else {
              this.$success({ dangerouslyUseHTMLString: true, message });
              this.data[type].status = 1;
            }
          } else {
            // this.test.message = "测试失败:" + res.message;
            // this.test.result = -1;
            this.data[type].status = -1;
            this.$errorTip(res.message);
          }
        })
        .catch((err) => {
          this.$errorTip("测试失败");
          // this.test.result = -1;
          // this.test.message = "测试失败";
        });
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

.content-form {
  padding: 10px;
  .el-collapse-item__content {
    .content {
      padding-top: 15px;
    }
  }
}
</style>
