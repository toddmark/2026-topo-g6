<template>
  <section>
    <hite-permission-mask
      value="resource:credential:view"
      default-text="当前角色无访问凭据的查看权限"
    >
      <hite-form
        label-position="right"
        label-width="120px"
        ref="topForm"
        class="top-form"
        :rules="checkListRules"
        :model="checkListForm"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="协议类型" key="checkList" prop="checkList">
              <hite-checkbox-group
                class="check-list"
                v-model="checkListForm.checkList"
                :disabled="!ifModifiableMode"
                @change="checkListChange"
              >
                <el-checkbox
                  v-for="(item, index) in options"
                  :label="item.value"
                  :key="item.value"
                  @change="
                    (checked) =>
                      handleCheckboxChange({ checked, protocol: item.value })
                  "
                  >{{ item.label }}</el-checkbox
                >
              </hite-checkbox-group>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
      <hite-collapse v-model="collapseValue">
        <hite-collapse-item
          :key="index"
          v-for="(item, index) in options"
          :title="`${item.value} 访问凭据`"
          :name="item.value"
          :style="`display: ${showTab(item.value)}`">
          <main class="content">
            <hite-form
              label-position="right"
              label-width="120px"
              :ref="'form_' + item.value"
              class="content-form"
              :rules="rules"
              :model="data[item.value]"
            >
              <hite-row>
                <!-- <hite-col :span="24" v-if="data[item.value].id">
                  <hite-form-item label="连接状态" prop="name" key="status">
                    <div class="cred-status" :class="getStatusCls({ item })">{{
                      getStatusText({ item })
                    }}</div>
                  </hite-form-item>
                </hite-col> -->

                <hite-col :span="12">
                  <hite-form-item label="凭据标识" prop="name" key="name">
                    <hite-input
                      v-model="data[item.value].name"
                      :disabled="true"
                    ></hite-input>
                    <div class="show-button">
                      <hite-button-group>
                        <el-tooltip
                          v-if="data[item.value].id"
                          content="测试"
                          placement="bottom"
                        >
                          <el-button
                            class="test-btn"
                            :loading="testLoadingMap[item.value]"
                            type="text"
                            @click="
                              reconnect({
                                id: mode.id,
                                credentialId: data[item.value].id,
                                type: item.value,
                              })
                            "
                            ><i
                              v-if="!testLoadingMap[item.value]"
                              class="iconfont"
                              >&#xe690;</i
                            ></el-button
                          >
                        </el-tooltip>
                        <el-tooltip content="替换" placement="bottom">
                          <hite-button
                            :disabled="!ifModifiableMode"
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
                  <hite-form-item label="标记" prop="flag" key="flag">
                    <hite-select
                      v-model="data[item.value].flag"
                      enum="system_flag"
                      :disabled="true"
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="data[item.value].id">
                  <hite-form-item
                    label="资源类型"
                    prop="resourceClass"
                    key="resourceClass"
                  >
                    <resource-meta
                      v-model="data[item.value].resourceClass"
                      :root="''"
                      :disabled="true"
                    ></resource-meta>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="data[item.value].id">
                  <hite-form-item label="协议类型" prop="protocol" key="protocol">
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
                    <hite-form-item
                      label="用户名"
                      prop="parameters.username"
                      key="parameters.username"
                    >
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
                    <hite-form-item
                      label="密码"
                      prop="parameters.password"
                      key="parameters.password"
                    >
                      <hite-input-password
                        v-if="
                          protocolInputType[`${data[item.value].protocol}Pwd`] ===
                          'password'
                        "
                        v-model="data[item.value].parameters.password"
                        readonly="readonly"
                        placeholder=""
                        :ref="`${data[item.value].protocol}-pwd`"
                        :always-encrypted="
                          $$hiteConfig.global.config.isHideCredPwdSwitch
                        "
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
                    <hite-form-item
                      label="安全级别"
                      prop="parameters.security"
                      key="parameters.security"
                    >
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
                    <hite-form-item
                      label="端口"
                      prop="parameters.port"
                      key="parameters.port"
                    >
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
                  <hite-form-item
                    label="数据库"
                    prop="parameters.database"
                    key="parameters.database"
                  >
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
                  <hite-form-item
                    label="数据库类型"
                    prop="parameters.resource"
                    key="parameters.resource"
                  >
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
                  <hite-form-item
                    label="资源类型"
                    prop="parameters.resource"
                    key="parameters.resource"
                  >
                    <hite-select
                      v-model="data[item.value].parameters.resource"
                      enum="credential_http_type"
                      disabled
                    ></hite-select>
                  </hite-form-item>
                </hite-col>
                <hite-col
                  :span="12"
                  v-if="data[item.value].protocol === 'http'"
                  key="httpResource"
                >
                  <hite-form-item
                    label="状态URL"
                    prop="parameters.location"
                    key="parameters.location"
                  >
                    <hite-input
                      v-model="data[item.value].parameters.location"
                      readonly="readonly"
                    ></hite-input>
                  </hite-form-item>
                </hite-col>

                <template v-if="isSnmpV3(item)">
                  <hite-col :span="12">
                    <hite-form-item
                      label="认证协议"
                      prop="parameters.authType"
                      key="parameters.authType"
                    >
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
                    <hite-form-item
                      label="认证密码"
                      prop="parameters.authPass"
                      key="parameters.authPass"
                    >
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
                        :always-encrypted="
                          $$hiteConfig.global.config.isHideCredPwdSwitch
                        "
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
                    <hite-form-item
                      label="加密协议"
                      prop="parameters.privType"
                      key="parameters.privType"
                    >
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
                    <hite-form-item
                      label="加密密码"
                      prop="parameters.privPass"
                      key="parameters.privPass"
                    >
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
                        :always-encrypted="
                          $$hiteConfig.global.config.isHideCredPwdSwitch
                        "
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
                      prop="parameters.communityRead"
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
                        :always-encrypted="
                          $$hiteConfig.global.config.isHideCredPwdSwitch
                        "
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
                      prop="parameters.snmpVersion"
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
                      prop="parameters.communityWrite"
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
                        :always-encrypted="
                          $$hiteConfig.global.config.isHideCredPwdSwitch
                        "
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
                    <hite-form-item
                      label="端口"
                      prop="parameters.port"
                      key="parameters.port"
                    >
                      <hite-input
                        v-model="data[item.value].parameters.port"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item
                      label="特权模式密码"
                      prop="parameters.enablePassword"
                      key="parameters.enablePassword"
                    >
                      <hite-input-password
                        v-model="data[item.value].parameters.enablePassword"
                        placeholder=""
                        maxlength="255"
                        readonly="readonly"
                        :always-encrypted="
                          $$hiteConfig.global.config.isHideCredPwdSwitch
                        "
                      ></hite-input-password>
                    </hite-form-item>
                  </hite-col>
                </template>

                <template v-if="data[item.value].protocol === 'opcua'">
                  <hite-col :span="12">
                    <hite-form-item
                      label="端口"
                      prop="parameters.port"
                      key="parameters.port"
                    >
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
                      prop="parameters.opcuaSecurityPolicy"
                      key="parameters.opcuaSecurityPolicy"
                    >
                      <hite-select
                        v-model="data[item.value].parameters.opcuaSecurityPolicy"
                        :options="opcuaSecurityPolicies"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="12">
                    <hite-form-item
                      label="消息安全模式"
                      prop="parameters.opcuaMessageSecurityMode"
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
                      prop="parameters.opcuaAuthType"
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
                    <hite-form-item
                      label="用户名"
                      prop="parameters.username"
                      key="parameters.username"
                    >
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
                    <hite-form-item
                      label="密码"
                      prop="parameters.password"
                      key="parameters.password"
                    >
                      <hite-input-password
                        v-model="data[item.value].parameters.password"
                        placeholder=""
                        maxlength="255"
                        readonly
                        :always-encrypted="
                          $$hiteConfig.global.config.isHideCredPwdSwitch
                        "
                      ></hite-input-password>
                    </hite-form-item>
                  </hite-col>
                </template>
                <hite-col :span="24" v-if="data[item.value].id">
                  <hite-form-item
                    label="描述"
                    prop="description"
                    key="description"
                  >
                    <hite-input
                      v-model="data[item.value].description"
                      type="textarea"
                      :rows="3"
                      readonly="readonly"
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
              </hite-row>
            </hite-form>
          </main>
        </hite-collapse-item>
      </hite-collapse>

      <credential-select
        hidden
        ref="credentialSelect"
        :protocol="currentClick.protocol"
        style="height: 25px; margin-top: -8px"
        @select="onSelect"
      ></credential-select>
    </hite-permission-mask>
  </section>
</template>

<script>
import credentialService from "@/api/monitor/credentialService.js";
import credentialSelect from "@/app/components/credential/select/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import toolService from "@/api/operation/toolService.js";
import { getObject } from "@/utils/index";

import {
  snmp2SnmpVersion,
  opcuaSecurityPolicies,
  opcuaMessageSecurityModes,
  opcuaAuthTypes,
} from "./utils/config";

export default {
  name: "HiteCredential",

  components: {
    resourceMeta,
    credentialSelect,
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
    // let tempOptions = JSON.parse(JSON.stringify(options));
    // let sshItem = tempOptions.findIndex((item) => item.value === "ssh");
    // if (sshItem > -1) {
    //   const sshIndex = sshItem;
    //   sshItem = tempOptions.slice(sshItem, sshItem + 1);
    //   tempOptions.splice(sshIndex, 1);
    // }
    // let telnetItem = tempOptions.findIndex((item) => item.value === "telnet");
    // if (telnetItem > -1) {
    //   const telnetIndex = telnetItem;
    //   telnetItem = tempOptions.slice(telnetItem, telnetItem + 1);
    //   tempOptions.splice(telnetIndex, 1);
    // }

    // options = [...sshItem, ...telnetItem, ...tempOptions];
    // 去掉头部排序

    return {
      options,
      snmp2SnmpVersion,
      opcuaSecurityPolicies,
      opcuaMessageSecurityModes,
      opcuaAuthTypes,
      mode: this.$attrs.mode,
      set: set,
      data: data,
      currentClick: {},
      protocolInputType,
      checkListForm: {
        checkList: [],
      },
      finishInitData: false,
      collapseValue: [],
      checkListRules: {
        // checkList: [
        //   { required: true, message: '不能为空', trigger: 'change' }
        // ],
      },
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      // 测试按钮loading状态
      testLoadingMap: {},
      afterInitCheckList: false
    };
  },
  watch: {
    data() {
      if (this.finishInitData) {
        this.$emit("dirty", true);
      }
    },
    'checkListForm.checkList'() {
      if(this.afterInitCheckList) {
        this.$emit("dirty", true);
      }
    },
  },
  computed: {
    // showOptions() {
    //   let result = [];
    //   result = this.options.filter((item) => {
    //     return this.data[item.value].id;
    //   });
    //   return result;
    // },
    routeName() {
      return this.$route.name || "";
    },
    ifModifiableMode() {
      if(this.$attrs.readonly != null) {
        if(!this.$attrs.readonly || this.$attrs.readonly === 'false') {
          return true
        } else {
          return false
        }
      }
      return this.routeName.includes("Edit") || this.routeName.includes("Add");
    },
  },

  created() {
    this.getCredential();
  },

  mounted() {},

  methods: {
    showTab(type) {
      return this.checkListForm.checkList.includes(type) ? "block;" : "none";
    },
    getCredential() {
      credentialService
        .getResourceCredential(this.mode.id)
        .then((res) => {
          if (res.status == 200) {
            if (res.data != null) {
              let len = res.data.length;

              const promiseList = [];

              for (let key in res.data) {
                this.$set(this.set, key, true);
                this.$set(this.data, key, { ...res.data[key], parameters: {} });
                if (res.data[key].id) {
                  this.checkListForm.checkList.push(key);
                  this.collapseValue.push(key);
                }
                const credentialObj = res.data[key];
                const reqPromise = credentialService.get(credentialObj.credential).then((res) => {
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
                }).catch((err) => {
                  console.log(err)
                });

                promiseList.push(reqPromise);
              }

              return Promise.all(promiseList);
            }
          }
        })
        .then(() => {
          this.finishInitData = true;
          this.$nextTick(() => {
            this.afterInitCheckList = true
          })
        })
        .catch((err) => {})
        .finally(() => {
          this.$emit("finishInitData");
        });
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

    getStatusCls({ item }) {
      const credentialData = this.data[item.value];

      if (credentialData) {
        if (credentialData.status === 1) {
          return "green-column";
        } else if (credentialData.status === -1) {
          return "red-column";
        } else if (credentialData.status === 0) {
          return "gray-column";
        }
      }

      return "gray-column";
    },

    getStatusText({ item }) {
      const credentialData = this.data[item.value];

      if (credentialData) {
        if (credentialData.status === 1) {
          return "连接";
        } else if (credentialData.status === -1) {
          return "断开";
        } else if (credentialData.status === 0) {
          return "未知";
        }
      }

      return "未知";
    },

    // changeInputType(ref, type) {
    //   if (this.protocolInputType[type] === "text") {
    //     this.protocolInputType[type] = "password";
    //   } else {
    //     this.protocolInputType[type] = "text";
    //   }
    // },

    reconnectOnAdd({ id, credentialId, type }) {
      const { metaClass, ip } = this.$attrs.data;

      if (!ip) {
        return this.$errorTip("请在基础信息中填写“管理IP”后，再进行测试");
      }

      const params = { ip, credentialId, metaClass };

      return toolService
        .checkConnectionByIp({ params })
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
          console.warn("🚀 ~ reconnect ~ err:", err);
          this.$errorTip("测试失败");
          // this.test.result = -1;
          // this.test.message = "测试失败";
        });
    },

    reconnectOnView({ id, credentialId, type }) {
      this.data[type].status = 0;
      return toolService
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
          console.warn("🚀 ~ reconnect ~ err:", err);
          this.$errorTip("测试失败");
          // this.test.result = -1;
          // this.test.message = "测试失败";
        });
    },

    async reconnect(...args) {
      const [{ type }] = args;

      this.$set(this.testLoadingMap, type, true);

      if (this.mode.type === "add") {
        await this.reconnectOnAdd(...args);
      } else {
        await this.reconnectOnView(...args);
      }

      this.$set(this.testLoadingMap, type, false);
    },

    // 标记“连接状态”
    toolsDialogResultChange(data = {}) {
      const { result, type } = data;

      if (this.data[type]) {
        this.data[type].status = result ? 1 : -1;
      }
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

      this.$emit("dirty");
    },
    checkListChange(val) {
      for (const key of Object.keys(this.data)) {
        if (!val.includes(key)) {
          this.data[key] = {};
        }
      }
    },
    $validate() {
      return new Promise(resolve => {
        if (!this.$refs.topForm) {
          return resolve(true);
        }

        this.$refs.topForm.validate(valid => {
          if(!valid) {
            resolve(false)
          } else {
            const validateOptions = this.options.filter(option => this.checkListForm.checkList.includes(option.value))
            if(validateOptions && validateOptions.length > 0) {
              this.$validateItem(0, validateOptions, resolve)
            } else {
              resolve(true)
            }
          }
        })

      })
    },
    $validateItem(index, validateOptions, resolve) {
      const item = validateOptions[index]
      this.$refs['form_' + item.value][0].validate(valid => {
        if(!valid) { // 如果有个校验不通过的，就返回false
          resolve(false)
        } else { // 此项校验通过
          if(index < validateOptions.length - 1) {
            this.$validateItem(index+1, validateOptions, resolve)
          } else { //如果是最后一项，则说明全部通过，直接返回true
            resolve(true)
          }
        }
      })
    },
    $afterSave(id, options) {
      const paramsData = {};
      this.checkListForm.checkList.forEach((item) => {
        paramsData[item] = this.data[item];
      });
      let credentialId = this.mode.id != null? this.mode.id: id
      credentialService
        .setResourceCredential(credentialId, paramsData)
        .then((res) => {
          if(options) {
            if(typeof options.successFn === 'function') {
              options.successFn();
            }
          }
        });
    },

    handleCheckboxChange({ checked, protocol }) {
      const findedIndex = this.collapseValue.findIndex(
        (collName) => collName === protocol
      );
      const finded = findedIndex > -1;

      // 选中
      if (checked) {
        // 在collapse没找到，那么放入collapse
        if (!finded) {
          this.collapseValue.push(protocol);
        }
      } else {
        // 取消选中，从collapseValue中删除对应protocol
        if (finded) {
          this.collapseValue.splice(findedIndex, 1);
        }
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
        this.isSnmp({ value }) && ["1", "2c"].includes(data[value].parameters.snmpVersion)
      );
    },

    isSnmpV3({ value }) {
      const { data } = this;

      return (
        this.isSnmp({ value }) && data[value].parameters.snmpVersion === "3"
      );
    },
  },
};
</script>

<style lang="scss" scoped>
.content {
  margin-top: 20px;
}
.show-button {
  position: absolute;
  right: 2px;
  top: 2px;
  cursor: pointer;
}
.test-btn {
  .iconfont {
    font-size: 16px;
  }
}

.top-form {
  margin-top: 5px;
}

.check-list {
  line-height: 32px;
  height: 32px;

  ::v-deep .el-checkbox-button.is-focus .el-checkbox-button__inner {
    border-color: var(--basic-border-color);
  }

  ::v-deep .el-checkbox-button__inner {
    color: var(--basic-font-color);
    background: var(--basic-bg-color);
    border-color: var(--basic-border-color);
  }
}
.cred-status {
  line-height: 32px;
}
</style>
