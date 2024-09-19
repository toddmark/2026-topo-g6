<template>
  <div class="container visitKeyEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button permission="resource:credential:edit" @click="goEdit"
          >编辑</hite-button
        >
        <hite-button permission="resource:credential:adapter" @click="showAdaptList"
          >适配</hite-button
        >
        <hite-button permission="resource:credential:test" v-if="ifShowTestBtn" key="test" @click="openTest"
          >测试</hite-button
        >
        <hite-button permission="resource:credential:add" key="add" @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="凭据标识" prop="name" key="name">
                      <hite-input
                        v-model="form.name"
                        :disabled="true"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记" prop="flag" key="flag">
                      <hite-select
                        v-model="form.flag"
                        enum="system_flag"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item
                      label="协议类型"
                      prop="protocol"
                      key="protocol"
                    >
                      <hite-select
                        v-model="form.protocol"
                        enum="monitor_credential_protocol"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.protocol === 'snmp'">
                    <hite-form-item label="协议版本" prop="parameters.snmpVersion" key="parameters.snmpVersion">
                      <hite-select v-model="form.parameters.snmpVersion" :options="snmp2SnmpVersion" disabled/>
                    </hite-form-item>
                  </hite-col>
                  <template
                    v-if="hasUsernameProtocols.includes(form.protocol) || (form.protocol === 'snmp' && form.parameters.snmpVersion == '3')"
                  >
                    <hite-col :span="12">
                      <hite-form-item
                        label="用户名"
                        prop="parameters.username"
                        key="parameters.username"
                      >
                        <hite-input
                          v-model="form.parameters.username"
                          readonly="readonly"
                        ></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col
                      :span="12"
                      v-if="hasPasswordProtocols.includes(form.protocol)"
                    >
                      <hite-form-item
                        label="密码"
                        prop="parameters.password"
                        key="parameters.password"
                      >
                        <hite-input-password v-model="form.parameters.password" readonly="readonly" placeholder=""></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-else>
                      <hite-form-item
                        label="安全级别"
                        prop="parameters.security"
                        key="parameters.security"
                      >
                        <hite-select
                          v-model="form.parameters.security"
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
                      :span="12"
                      v-if="hasEnablePasswordProtocols.includes(form.protocol)"
                    >
                      <hite-form-item
                        label="特权模式密码"
                        prop="parameters.enablePassword"
                        key="parameters.enablePassword"
                      >
                        <hite-input-password
                          v-model="form.parameters.enablePassword"
                          placeholder=""
                          maxlength="255"
                          readonly="readonly"
                        ></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template v-if="form.protocol === 'snmp' && form.parameters.snmpVersion == '3'">
                    <hite-col :span="12">
                      <hite-form-item
                        label="认证协议"
                        prop="parameters.authType"
                        key="parameters.authType"
                      >
                        <hite-select
                          v-model="form.parameters.authType"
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
                        <hite-input-password v-model="form.parameters.authPass" maxlength="255" readonly="readonly" placeholder=""></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template
                    v-if="
                      form.protocol === 'snmp' && form.parameters.snmpVersion == '3' && form.parameters.security == 3
                    "
                  >
                    <hite-col :span="12">
                      <hite-form-item
                        label="加密协议"
                        prop="parameters.privType"
                        key="parameters.privType"
                      >
                        <hite-select
                          v-model="form.parameters.privType"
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
                        <hite-input-password v-model="form.parameters.privPass" maxlength="255" readonly="readonly" placeholder=""></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template v-if="['ssh', 'snmp', 'jdbc', 'winrm', 'telnet', 'onvif', 'mongodb', 'http', 'jedis', 'jmx', 'mqtt'].includes(form.protocol)">
                    <hite-col :span="12" v-if="form.protocol === 'snmp' && form.parameters.snmpVersion == '2c'">
                      <hite-form-item
                        label="读共同体名"
                        prop="parameters.communityRead"
                        key="parameters.communityRead"
                      >
                        <hite-input-password v-model="form.parameters.communityRead" maxlength="50" readonly="readonly" placeholder=""></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item
                        label="端口"
                        prop="parameters.port"
                        key="parameters.port"
                      >
                        <hite-input
                          v-model="form.parameters.port"
                          readonly="readonly"
                        ></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.protocol === 'ssh'">
                      <hite-form-item label="版本" prop="parameters.protocol" key="parameters.protocol">
                        <hite-select
                          v-model="form.parameters.protocol"
                          :options="protocolOptions"
                          disabled
                        ></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="['jdbc', 'mongodb'].includes(form.protocol)" key="database">
                      <hite-form-item label="数据库" prop="parameters.database" key="parameters.database">
                        <hite-input v-model="form.parameters.database" placeholder="请输入" maxlength="50" readonly="readonly" />
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.protocol === 'jdbc'" key="jdbcResource">
                      <hite-form-item label="数据库类型" prop="parameters.resource" key="parameters.resource">
                        <hite-select v-model="form.parameters.resource" enum="credential_jdbc_type" disabled></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.protocol === 'http'" key="httpResource">
                      <hite-form-item label="资源类型" prop="parameters.resource" key="parameters.resource">
                        <hite-select v-model="form.parameters.resource" enum="credential_http_type" disabled></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.protocol === 'snmp' && form.parameters.snmpVersion == '2c'">
                      <hite-form-item
                        label="写共同体名"
                        prop="parameters.communityWrite"
                        key="parameters.communityWrite"
                      >
                        <hite-input-password v-model="form.parameters.communityWrite" maxlength="50" readonly="readonly" placeholder=""></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template v-if="form.protocol==='opcua'">
                    <hite-col :span="12">
                      <hite-form-item label="端口" prop="parameters.port" key="parameters.port">
                        <el-input-number v-model="form.parameters.port" :min="1" :max="8000" :controls="false" placeholder="" style="width:100%;" />
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12">
                      <hite-form-item label="安全策略" prop="parameters.opcuaSecurityPolicy" key="parameters.opcuaSecurityPolicy">
                        <hite-select v-model="form.parameters.opcuaSecurityPolicy" :options="opcuaSecurityPolicies" disabled></hite-select>
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12">
                      <hite-form-item label="消息安全模式" prop="parameters.opcuaMessageSecurityMode" key="parameters.opcuaMessageSecurityMode">
                        <hite-select v-model="form.parameters.opcuaMessageSecurityMode" :options="opcuaMessageSecurityModes" disabled></hite-select>
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12">
                      <hite-form-item label="认证方式" prop="parameters.opcuaAuthType" key="parameters.opcuaAuthType">
                        <hite-select v-model="form.parameters.opcuaAuthType" :options="opcuaAuthTypes" disabled></hite-select>
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12" v-if="form.parameters.opcuaAuthType==2">
                      <hite-form-item label="用户名" prop="parameters.username" key="parameters.username">
                        <hite-input v-model="form.parameters.username" placeholder="" maxlength="50" readonly></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.parameters.opcuaAuthType==2">
                      <hite-form-item label="密码" prop="parameters.password" key="parameters.password">
                        <hite-input-password v-model="form.parameters.password" placeholder="" maxlength="255" readonly></hite-input-password>
                      </hite-form-item>
                    </hite-col>

                  </template>
                  <hite-col :span="24">
                    <hite-form-item
                      label="描述"
                      prop="description"
                      key="description"
                    >
                      <hite-input
                        v-model="form.description"
                        type="textarea"
                        :rows="3"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="资源范围" name="2">
              <main class="content">
                <!-- <hite-form-item
                  label="资源条件"
                  prop="conditions"
                  key="conditions"
                  v-if="form.resourceClass != null && form.resourceClass != ''"
                >
                  <hite-filter-panel
                    v-model="form.conditions"
                    :level-limit="3"
                    :columns="properties"
                    :headerTitles="[
                      '参数',
                      '属性名称',
                      '比较符',
                      '阈值',
                      '关联条件',
                    ]"
                    readonly
                  ></hite-filter-panel>
                </hite-form-item> -->
                <hite-col :span="12" v-if="form.protocol != 'snmp'">
                  <hite-form-item
                    label="资源类型"
                    prop="resourceClass"
                    key="resourceClass"
                  >
                    <resource-meta
                      v-model="form.resourceClass"
                      :root="root"
                      :disabled="true"
                      ignore="Link,Subnet,device"
                    ></resource-meta>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="IP范围">
                    <hite-ip-range v-model="form.conditions" :multiple="true" :disabled="true"></hite-ip-range>
                  </hite-form-item>
                </hite-col>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <tools-dialog :config="act"></tools-dialog>
    <adapt-list ref="adaptListRef" :form="form"/>
  </div>
</template>

<script src="./visitKeyDetail.js">
</script>

<style lang="scss" scoped>
.visitKeyDetail-container {
}
</style>
