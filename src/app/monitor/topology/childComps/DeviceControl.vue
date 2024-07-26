<template>
  <div>
    <!-- -->
    <hite-dialog
      title="设备管控"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="closeDialog"
    >
      <hite-collapse v-model="collapseValue">
        <hite-collapse-item title="访问凭据" name="1">
          <el-tabs type="card">
            <el-tab-pane
              :key="item"
              :label="`${item} 访问凭据`"
              v-for="item in ['ssh', 'telnet']"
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
                    <hite-form-item label=" " prop="name" key="status">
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
                          <el-tooltip content="测试" placement="bottom">
                            <hite-button
                              class="test-btn"
                              v-if="credentialData[item].id"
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

                  <hite-col :span="24" v-if="credentialData[item].id">
                    <hite-form-item
                      label="描述"
                      prop="description"
                      key="description"
                    >
                      <hite-input
                        v-model="credentialData[item].description"
                        type="textarea"
                        :rows="3"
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
          <el-tabs type="card">
            <el-tab-pane label="开启端口"
              >开启交换机指定端口，请选择需要开启的交换机端口。</el-tab-pane
            >
            <el-tab-pane label="关闭端口"
              >关闭交换机指定端口，请选择需要开启的交换机端口。</el-tab-pane
            >
            <el-tab-pane label="开启STP"
              >打开交换机指定端口的STP(生成树协议),
              请选择需要开启的交换机端口。</el-tab-pane
            >
            <el-tab-pane label="关闭STP"
              >关闭交换机指定端口的STP(生成树协议),
              请选择需要开启的交换机端口。</el-tab-pane
            >
            <el-tab-pane label="MAC绑定"
              >将交换机指定端口绑定MAC地址，请选择需要开启的交换机端口，输入对应的MAC地址。</el-tab-pane
            >
            <el-tab-pane label="路由配置">配置交换机的静态路由。</el-tab-pane>
            <el-tab-pane label="时钟同步"
              >配置交换机的时钟同步源，用于同步自身时钟。</el-tab-pane
            >
            <el-tab-pane label="Trap发送"
              >配置交换机的Trap接收地址，所产生的SnmpTrap消息将发送到对应的IP。</el-tab-pane
            >
            <el-tab-pane label="添加管理账号"
              >为交换机添加管理账号。</el-tab-pane
            >
            <el-tab-pane label="添加共同体名"
              >为交换机添加SNMP共同体名。</el-tab-pane
            >
            <el-tab-pane label="QOS转发"
              >高级QOS,通过标记流量，进行优先级转发</el-tab-pane
            >
            <el-tab-pane label="ACL控制"
              >定义基于源目IP，源目端口号的ACL控制策略。</el-tab-pane
            >
          </el-tabs>
        </hite-collapse-item>
      </hite-collapse>

      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialog">取消</hite-button>
        <hite-button @click="confirmDialog">确认</hite-button>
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
import resourceMeta from "@/app/components/meta/resource/index.vue";

import credentialSelect from "@/app/components/credential/select/index.vue";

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
      } else {
        protocolInputType[option.value] = "password";
      }
    }
    return {
      visible: false,
      collapseValue: "2",
      model: null,
      credentialData: { ssh: { parameters: {} }, telnet: { parameters: {} } },
      currentClick: {},
      protocolInputType,
    };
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
    },

    getCredential() {
      credentialService
        .getResourceCredential(this.model.resourceId)
        .then((res) => {
          if (res.data) {
            const { ssh, telnet } = res.data;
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
            ["ssh", "telnet"].forEach((key) => {
              console.log("🚀 ~ .then ~ key:", key);
              credentialService
                .get(this.credentialData[key].credential)
                .then((res) => {
                  if (res.status === 200) {
                    // this.form = res.data ? res.data : {};
                    this.credentialData[key] = {
                      ...this.credentialData[key],
                      ...res.data,
                    };
                  } else {
                    // this.$message.error(res.message);
                    this.$errorTip(res.message);
                  }
                });
            });
          }
        });
    },

    confirmDialog() {},

    closeDialog() {
      this.visible = false;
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

            let message = `${type}连接测试成功`;

            if (this.isSnmpV1OrV2({ value: type })) {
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
                this.credentialData[type].status = 1;
              } else if (allFail) {
                this.$error(options);
                this.credentialData[type].status = -1;
              } else {
                this.$message.warning(options);
                this.credentialData[type].status = 1;
              }
            } else {
              this.$success({ dangerouslyUseHTMLString: true, message });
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
      console.log("🚀 ~ onSelect ~ item:", item);
      this.credentialData[this.currentClick.protocol] = {
        ...item,
        status: 0,
        resourceId: this.model.id,
      };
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
</style>
