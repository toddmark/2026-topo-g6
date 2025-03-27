<template>
  <div>
    <!-- -->
    <hite-dialog
      class="common-dialog"
      :title="title"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="closeDialog"
    >
      <div class="dialog-wrapper">
        <hite-collapse>
          <hite-collapse-item title="访问凭据" name="1">
            <div class="tabs-container">
              <el-tabs class="tabs" type="card" v-model="tabValue">
                <el-tab-pane
                  v-for="item in ['ssh', 'telnet']"
                  :key="item"
                  :label="`${item} 访问凭据`"
                  :name="item"
                >
                  <hite-form
                    class="device-control-form"
                    label-position="right"
                    label-width="106px"
                    ref="form"
                  >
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

                      <hite-col :span="12">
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

                      <hite-col :span="12" v-if="credentialData[item].id">
                        <hite-form-item label="标记" prop="flag" key="flag">
                          <hite-select
                            v-model="credentialData[item].flag"
                            enum="system_flag"
                            :disabled="true"
                          ></hite-select>
                        </hite-form-item>
                      </hite-col>

                      <hite-col :span="12" v-if="credentialData[item].id">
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

                      <hite-col :span="12" v-if="credentialData[item].id">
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

                      <hite-col :span="12">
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
                        :span="12"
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
                        :span="12"
                        v-if="
                          ['ssh', 'telnet'].includes(
                            credentialData[item].protocol
                          )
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
                            v-model="
                              credentialData[item].parameters.enablePassword
                            "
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
                            v-model="
                              credentialData[item].parameters.enablePassword
                            "
                            readonly="readonly"
                            :ref="`${credentialData[item].protocol}-enablePassword`"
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
                            v-model="credentialData[item].parameters.port"
                            readonly="readonly"
                          ></hite-input>
                        </hite-form-item>
                      </hite-col>
                    </hite-row>
                  </hite-form>
                </el-tab-pane>
              </el-tabs>
            </div>
          </hite-collapse-item>

          <hite-collapse-item title="设备管理" name="2">
            <div class="tabs-container">
              <el-tabs class="tabs" type="card" v-model="controlTab">
                <el-tab-pane
                  v-if="isShowOpenPort(this)"
                  :label="isCurrent('openPort', '开启端口')"
                  class="control-tab"
                  name="openPort"
                >
                  <hite-tip class="control-tip">
                    <span>
                      开启交换机指定端口，请选择需要开启的交换机端口。
                    </span>
                  </hite-tip>

                  <hite-form
                    class="device-control-form"
                    label-position="right"
                    label-width="106px"
                    ref="form"
                  >
                    <hite-row>
                      <hite-col :span="12">
                        <hite-form-item label="端口号" key="status">
                          <hite-select
                            v-model="form.openPort"
                            :options="ports"
                          />
                        </hite-form-item>
                      </hite-col>
                    </hite-row>
                  </hite-form>
                </el-tab-pane>

                <el-tab-pane
                  v-if="isShowClosePort(this)"
                  :label="isCurrent('closePort', '关闭端口')"
                  class="control-tab"
                  name="closePort"
                >
                  <hite-tip class="control-tip">
                    <span>
                      关闭交换机指定端口，请选择需要关闭的交换机端口。
                    </span>
                  </hite-tip>

                  <hite-form
                    label-position="right"
                    label-width="120px"
                    ref="form"
                  >
                    <hite-row>
                      <hite-col :span="12">
                        <hite-form-item label="端口号" key="status">
                          <hite-select
                            v-model="form.closePort"
                            :options="ports"
                          />
                        </hite-form-item>
                      </hite-col>
                    </hite-row>
                  </hite-form>
                </el-tab-pane>

                <el-tab-pane
                  v-if="isShowOpenSTP(this)"
                  :label="isCurrent('openSTP', '开启STP')"
                  class="control-tab"
                  name="openSTP"
                >
                  <hite-tip class="control-tip">
                    <span v-if="isCisco">
                      打开交换机指定端口的STP(生成树协议),
                      请输入需要开启的交换机Vlan。
                    </span>
                    <span v-else>
                      打开交换机指定端口的STP(生成树协议),
                      请选择需要开启的交换机端口。
                    </span>
                  </hite-tip>

                  <hite-form
                    label-position="right"
                    label-width="120px"
                    ref="form"
                  >
                    <hite-row>
                      <hite-col :span="12">
                        <hite-form-item v-if="isCisco" label="Vlan" key="openSTP-cisco">
                          <hite-input-number
                            v-model="form.openSTP"
                            :controls="false"
                            :min="1"
                            placeholder="请输入"
                            style="width: 100%"
                          />
                        </hite-form-item>
                        <hite-form-item v-else label="端口号" key="openSTP">
                          <hite-select
                            v-model="form.openSTP"
                            :options="ports"
                          />
                        </hite-form-item>
                      </hite-col>
                    </hite-row>
                  </hite-form>
                </el-tab-pane>

                <el-tab-pane
                  v-if="isShowCloseSTP(this)"
                  :label="isCurrent('closeSTP', '关闭STP')"
                  name="closeSTP"
                  class="control-tab"
                >
                  <hite-tip class="control-tip">
                    <span v-if="isCisco">
                      关闭交换机指定端口的STP(生成树协议),
                      请输入需要开启的交换机Vlan。
                    </span>
                    <span v-else>
                      关闭交换机指定端口的STP(生成树协议),
                      请选择需要关闭的交换机端口。
                    </span>
                  </hite-tip>

                  <hite-form
                    label-position="right"
                    label-width="120px"
                    ref="form"
                  >
                    <hite-row>
                      <hite-col :span="12">
                        <hite-form-item v-if="isCisco" label="Vlan" key="closeSTP-cisco">
                          <hite-input-number
                            v-model="form.closeSTP"
                            :controls="false"
                            :min="1"
                            placeholder="请输入"
                            style="width: 100%"
                          />
                        </hite-form-item>
                        <hite-form-item v-else label="端口号" key="closeSTP">
                          <hite-select
                            v-model="form.closeSTP"
                            :options="ports"
                          />
                        </hite-form-item>
                      </hite-col>
                    </hite-row>
                  </hite-form>
                </el-tab-pane>

                <el-tab-pane
                  v-if="isShowPortBindMac(this)"
                  :label="isCurrent('portBindMac', 'MAC绑定')"
                  name="portBindMac"
                  class="control-tab"
                >
                  <hite-tip class="control-tip">
                    <span>
                      将交换机指定端口绑定MAC地址，请选择需要开启的交换机端口，输入对应的MAC地址。
                    </span>
                  </hite-tip>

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
                  v-if="isShowConfigStaticRoute(this)"
                  :label="isCurrent('configStaticRoute', '路由配置')"
                  name="configStaticRoute"
                  class="control-tab"
                >
                  <hite-tip class="control-tip">
                    <span>配置交换机的静态路由。</span>
                  </hite-tip>

                  <hite-static-table
                    :config="configStaticRouteTable"
                    :value="form.configStaticRoute"
                  >
                    <template v-slot:row="scope">
                      <hite-ip-address
                        v-if="scope.column.name == 'targetIp'"
                        v-model="scope.row.targetIp"
                      ></hite-ip-address>

                      <hite-ip-address
                        v-if="scope.column.name == 'mask'"
                        v-model="scope.row.mask"
                      ></hite-ip-address>

                      <hite-ip-address
                        v-if="scope.column.name == 'gateway'"
                        v-model="scope.row.gateway"
                      ></hite-ip-address>
                    </template>
                  </hite-static-table>
                </el-tab-pane>

                <el-tab-pane
                  v-if="isShowSyncNTP(this)"
                  :label="isCurrent('syncNTP', '时钟同步')"
                  name="syncNTP"
                  class="control-tab"
                >
                  <hite-tip class="control-tip">
                    <span>配置交换机的时钟同步源，用于同步自身时钟。</span>
                  </hite-tip>

                  <hite-form
                    label-position="right"
                    label-width="120px"
                    ref="form"
                  >
                    <hite-row>
                      <hite-col :span="12">
                        <hite-form-item label="IP" key="IP">
                          <hite-ip-address
                            style="width: 300px"
                            v-model="form.syncNTP[0].ntpServerIp"
                          ></hite-ip-address>
                        </hite-form-item>
                      </hite-col>
                    </hite-row>
                  </hite-form>
                </el-tab-pane>

                <el-tab-pane
                  v-if="isShowConfigTrap(this)"
                  :label="isCurrent('configTrap', 'Trap发送')"
                  name="configTrap"
                  class="control-tab"
                >
                  <hite-tip class="control-tip">
                    <span
                      >配置交换机的Trap接收地址，所产生的SnmpTrap消息将发送到对应的IP。</span
                    >
                  </hite-tip>

                  <hite-static-table
                    :config="configTrapTable"
                    :value="form.configTrap"
                  >
                    <template v-slot:row="scope">
                      <hite-ip-address
                        style="width: 300px"
                        v-if="scope.column.name === 'trapIp'"
                        v-model="scope.row.trapIp"
                      />
                      <hite-input
                        style="width: 300px"
                        v-if="scope.column.name === 'securityName'"
                        v-model="scope.row.securityName"
                      />
                    </template>
                  </hite-static-table>
                </el-tab-pane>

                <el-tab-pane
                  v-if="isShowCreateUser(this)"
                  :label="isCurrent('createUser', '添加管理账号')"
                  name="createUser"
                  class="control-tab"
                >
                  <hite-tip class="control-tip">
                    <span>为交换机添加管理账号。</span>
                  </hite-tip>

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
                  v-if="isShowConfigSNMP(this)"
                  :label="isCurrent('configSNMP', '添加共同体名')"
                  name="configSNMP"
                  class="control-tab"
                >
                  <hite-tip class="control-tip">
                    <span>为交换机添加SNMP共同体名。</span>
                  </hite-tip>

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
                  v-if="isShowQos(this)"
                >
                  <hite-tip class="control-tip">
                    <span>高级QOS,通过标记流量，进行优先级转发</span>
                  </hite-tip>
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
                  v-if="isShowAcl(this)"
                >
                  <hite-tip class="control-tip">
                    <span>定义基于源目IP，源目端口号的ACL控制策略。</span>
                  </hite-tip>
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
                      <hite-ip-address
                        v-if="scope.column.name == 'startIp'"
                        v-model="scope.row.startIp"
                      />
                      <hite-input
                        v-if="scope.column.name == 'startPort'"
                        v-model="scope.row.startPort"
                      ></hite-input>
                      <hite-ip-address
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
            </div>
          </hite-collapse-item>
        </hite-collapse>
      </div>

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

<script src="./index.js"></script>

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
      margin-bottom: 5px;
      ::v-deep {
        .alert-display-text {
          color: var(--tags-view-item-active-color);
        }
      }
    }
  }
}
.tabs {
  margin-top: 20px;
}
.dialog-wrapper {
  padding: 5px 8px;
  &::after {
    content: "";
    display: block;
    clear: both;
  }
}
::v-deep {
  .el-collapse-item__content {
    padding-bottom: 0 !important;
  }
  .el-tabs.el-tabs--card .el-tabs__header .el-tabs__item.is-active {
    border-color: var(--el-collapse-item-border-color);
  }
}
.tabs-container {
  padding: 8px 8px 11px;
  .tabs {
    margin-top: 0;
  }
}
.device-control-form {
  padding-left: 25px;
  padding-right: 51px;
}
.control-tab {
  padding: 0;
}
</style>
