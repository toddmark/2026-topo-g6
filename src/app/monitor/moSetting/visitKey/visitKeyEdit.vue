<template>
  <div class="container visitKeyEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button key="save" :disabled="!unsave" @click="save">保存</hite-button>
        <!-- <hite-button @click="showResource = true">命中清单</hite-button> -->
        <hite-button permission="resource:credential:test" v-if="ifShowTestBtn" key="test" @click="openTest">测试</hite-button>
        <hite-button permission="resource:credential:add" key="add" @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form"
          class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="凭据标识" prop="name" key="name">
                      <hite-input v-model="form.name" placeholder="请输入" maxlength="20" :disabled="true"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记" prop="flag" key="flag">
                      <hite-select v-model="form.flag" enum="system_flag" :disabled="true"
                        placeholder="自定义"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="协议类型" prop="protocol" key="protocol">
                      <hite-select v-model="form.protocol" enum="monitor_credential_protocol" disabled
                        placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.protocol === 'snmp' && form.id != null">
                    <hite-form-item label="协议版本" prop="parameters.snmpVersion" key="parameters.snmpVersion">
                      <hite-select v-model="form.parameters.snmpVersion" :options="snmp2SnmpVersion" @change="snmpVersionChange"/>
                    </hite-form-item>
                  </hite-col>
                  <template
                    v-if="hasUsernameProtocols.includes(form.protocol) || (form.protocol === 'snmp' && form.parameters.snmpVersion == '3')">
                    <hite-col :span="12">
                      <hite-form-item label="用户名" prop="parameters.username" key="parameters.username" :required="requireUsernameProtocols.includes(form.protocol)">
                        <hite-input v-model="form.parameters.username" placeholder="请输入" maxlength="50"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12"
                      v-if="hasPasswordProtocols.includes(form.protocol)">
                      <hite-form-item label="密码" prop="parameters.password" key="parameters.password">
                        <hite-input-password v-model="form.parameters.password" placeholder="请输入" maxlength="255"></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-else>
                      <hite-form-item label="安全级别" prop="parameters.security" key="parameters.security">
                        <hite-select v-model="form.parameters.security" :options="[{
                          label: 'authNoPriv',
                          value: 2
                        }, {
                          label: 'authPriv',
                          value: 3
                        }]" first></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="hasEnablePasswordProtocols.includes(form.protocol)">
                      <hite-form-item label="特权模式密码" prop="parameters.enablePassword" key="parameters.enablePassword">
                        <hite-input-password v-model="form.parameters.enablePassword" placeholder="请输入" maxlength="255"></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template v-if="form.protocol === 'snmp' && form.parameters.snmpVersion == '3'">
                    <hite-col :span="12">
                      <hite-form-item label="认证协议" prop="parameters.authType" key="parameters.authType">
                        <hite-select v-model="form.parameters.authType" :options="[{
                          label: 'SHA',
                          value: 0
                        }, {
                          label: 'MD5',
                          value: 1
                        }, {
                          label: 'SHA256',
                          value: 2
                        }]" first></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="认证密码" prop="parameters.authPass" key="parameters.authPass">
                        <hite-input-password v-model="form.parameters.authPass" placeholder="请输入" maxlength="255"></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template v-if="form.protocol === 'snmp' && form.parameters.snmpVersion == '3' && form.parameters.security == 3">
                    <hite-col :span="12">
                      <hite-form-item label="加密协议" prop="parameters.privType" key="parameters.privType">
                        <hite-select v-model="form.parameters.privType" :options="[{
                          label: 'DES',
                          value: 0
                        }, {
                          label: 'DESEDE',
                          value: 1
                        }, {
                          label: 'AES128',
                          value: 2
                        }, {
                          label: 'AES192',
                          value: 3
                        }, {
                          label: 'AES256',
                          value: 4
                        }]" first></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="加密密码" prop="parameters.privPass" key="parameters.privPass">
                        <hite-input-password v-model="form.parameters.privPass" placeholder="请输入" maxlength="255"></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template
                    v-if="['ssh', 'snmp', 'jdbc', 'winrm', 'telnet', 'onvif', 'mongodb', 'http', 'jedis', 'jmx', 'mqtt'].includes(form.protocol)">
                    <hite-col :span="12" v-if="form.protocol === 'snmp' && form.parameters.snmpVersion == '2c'">
                      <hite-form-item label="读共同体名" prop="parameters.communityRead" key="parameters.communityRead">
                        <hite-input-password v-model="form.parameters.communityRead" placeholder="请输入" maxlength="50"></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="端口" prop="parameters.port" key="parameters.port" :required="requirePortProtocols.includes(form.protocol)">
                        <hite-input-number v-model="form.parameters.port" :max="99999" :controls="false"
                          placeholder="请输入" style="width:100%;" />
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.protocol === 'ssh'">
                      <hite-form-item label="版本" prop="parameters.protocol" key="parameters.protocol">
                        <hite-select
                          v-model="form.parameters.protocol"
                          :options="protocolOptions"
                        ></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="['jdbc', 'mongodb'].includes(form.protocol)" key="database">
                      <hite-form-item label="数据库" prop="parameters.database" key="parameters.database">
                        <hite-input v-model="form.parameters.database" placeholder="请输入" maxlength="50" />
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.protocol === 'jdbc'" key="jdbcResource">
                      <hite-form-item label="数据库类型" prop="parameters.resource" key="parameters.resource">
                        <hite-select v-model="form.parameters.resource" enum="credential_jdbc_type"></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.protocol === 'http'" key="httpResource">
                      <hite-form-item label="资源类型" prop="parameters.resource" key="parameters.resource">
                        <hite-select v-model="form.parameters.resource" enum="credential_http_type"></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.protocol === 'snmp' && form.parameters.snmpVersion == '2c'">
                      <hite-form-item label="写共同体名" prop="parameters.communityWrite" key="parameters.communityWrite">
                        <hite-input-password v-model="form.parameters.communityWrite" placeholder="请输入" maxlength="50"></hite-input-password>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template v-if="form.protocol==='opcua'">
                    <hite-col :span="12">
                      <hite-form-item label="端口" prop="parameters.port" key="parameters.port" required>
                        <hite-input-number v-model="form.parameters.port" :max="8000" :controls="false" placeholder="请输入" style="width:100%;" />
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12">
                      <hite-form-item label="安全策略" prop="parameters.opcuaSecurityPolicy" key="parameters.opcuaSecurityPolicy">
                        <hite-select v-model="form.parameters.opcuaSecurityPolicy" :options="opcuaSecurityPolicies" @change="opcuaSecurityPolicyChange"></hite-select>
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12">
                      <hite-form-item label="消息安全模式" prop="parameters.opcuaMessageSecurityMode" key="parameters.opcuaMessageSecurityMode">
                        <hite-select v-model="form.parameters.opcuaMessageSecurityMode" :options="opcuaMessageSecurityModes"></hite-select>
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12">
                      <hite-form-item label="认证方式" prop="parameters.opcuaAuthType" key="parameters.opcuaAuthType">
                        <hite-select v-model="form.parameters.opcuaAuthType" :options="opcuaAuthTypes" @change="opcuaAuthTypeChange"></hite-select>
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12" v-if="form.parameters.opcuaAuthType==2">
                      <hite-form-item label="用户名" prop="parameters.username" key="parameters.username">
                        <hite-input v-model="form.parameters.username" placeholder="请输入" maxlength="50"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12" v-if="form.parameters.opcuaAuthType==2">
                      <hite-form-item label="密码" prop="parameters.password" key="parameters.password">
                        <hite-input-password v-model="form.parameters.password" placeholder="请输入" maxlength="255"></hite-input-password>
                      </hite-form-item>
                    </hite-col>

                  </template>
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description" key="description">
                      <hite-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入"
                        maxlength="255"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="资源范围" name="2">
              <main class="content">
                <!-- <hite-form-item label="资源条件" prop="conditions" key="conditions"
                  v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-filter-panel v-model="form.conditions" :level-limit="3" :columns="properties"
                    :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']"></hite-filter-panel>
                </hite-form-item> -->
                <hite-col :span="12" v-if="form.protocol != 'snmp'">
                  <hite-form-item label="资源类型" prop="resourceClass" key="resourceClass">
                    <resource-meta v-model="form.resourceClass" :root="form.protocol == 'jdbc' ? 'database' : 'Resource'"
                      placeholder="请选择" :disabled="form.protocol == 'wmi'" ignore="Link,Subnet,device"></resource-meta>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="IP范围">
                    <hite-ip-range v-model="form.conditions" :multiple="true"></hite-ip-range>
                  </hite-form-item>
                </hite-col>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <tools-dialog :config="act"></tools-dialog>
    <hite-dialog title="命中清单" :visible.sync="showResource" width="75%" height="80%" @close="showResource = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <resource-list v-if="showResource" :credential="form" :meta="form.resourceClass" :conditions="form.conditions"></resource-list>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showResource = false">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./visitKeyEdit.js">
</script>

<style lang="scss" scoped>
::v-deep {
  .el-input-number .el-input__inner {
    text-align: left;
  }
}</style>
