import credentialService from "@/api/monitor/credentialService.js";
import toolService from "@/api/operation/toolService.js";
import resourceService from "@/api/cmdb/resourceService.js";

import resourceMeta from "@/app/components/meta/resource/index.vue";
import credentialSelect from "@/app/components/credential/select/index.vue";
import { getObject, getString } from "@/utils/index";
import {
  isShowOpenPort,
  isShowClosePort,
  isShowOpenSTP,
  isShowCloseSTP,
  isShowPortBindMac,
  isShowConfigStaticRoute,
  isShowSyncNTP,
  isShowConfigTrap,
  isShowCreateUser,
  isShowConfigSNMP,
  isShowAcl,
  isShowQos,
} from "./utils/index";

const initForm = {
  openPort: "",
  closePort: "",
  closeSTP: "",
  openSTP: "",
  portBindMac: [{ portName: "", bindMac: "" }],
  configStaticRoute: [{ targetIp: "", mask: "255.255.255.0", gateway: "" }],
  syncNTP: [{ ntpServerIp: "" }],
  configTrap: [{ trapIp: "", securityName: "" }],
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
      credentialData: {
        ssh: { parameters: {} },
        telnet: { parameters: {} },
        snmp: { parameters: {} },
      },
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
      },
    };
  },

  computed: {
    title() {
      const model = getObject(this.model);
      const ip = getString(model.ip);
      return `设备管控${ip}`;
    },
    aclSwitch() {
      if (this.model) {
        // 海斯科、Moxa、东土、三旺、思科
        const excludeCls = [
          "hiscom",
          "moxa_switch",
          "kyland",
          "3onedata",
          "cisco",
        ];
        return !excludeCls.includes(this.model.resourceClass);
      } else {
        return false;
      }
    },
    qosSwitch() {
      // same with aclSwitch currently
      return this.aclSwitch;
    },
    isCisco() {
      return "cisco" === this.model?.resourceClass;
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
              if (this.credentialData[key]?.credential) {
                credentialService
                  .get(this.credentialData[key].credential)
                  .then((res) => {
                    if (res.status === 200) {
                      // this.form = res.data ? res.data : {};
                      this.credentialData[key] = {
                        ...this.credentialData[key],
                        ...res.data,
                      };
                      if (key === "snmp") {
                        this.form.configTrap.forEach(
                          (row) =>
                            (row.securityName =
                              this.credentialData?.snmp?.parameters
                                ?.communityRead || "public")
                        );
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
      const { parameters, id } = this.credentialData[this.tabValue];
      if (id == null || id === "") {
        this.$message({
          message: "请选择访问凭据",
          type: "warning",
        });
        return;
      }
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
        let portName = "";

        if (this.isCisco && ["closeSTP", "openSTP"].includes(this.controlTab)) {
          portName = String(this.form[this.controlTab]);
        } else {
          portName = this.formatPortName(this.form[this.controlTab]);
        }

        params.params = [{ portName }];
      } else {
        params.params = JSON.parse(
          JSON.stringify(this.form[`${this.controlTab}`])
        );
        if (
          ["portBindMac", "aclControl", "qosControl"].includes(this.controlTab)
        ) {
          params.params = params.params.map((portItem) => {
            if (this.controlTab === "portBindMac") {
              const target = this.ports.find(
                (item) => portItem.portName === item.name
              )

              if (target) {
                portItem.vlan = target.vlan;
              }

              const regMac = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
              if (!regMac.test(portItem.bindMac)) {
                validateMac = false;
              }
            }
            portItem.portName = this.formatPortName(portItem.portName);
            return portItem;
          });
        }
      }

      if (!validateMac) {
        this.$errorTip("MAC 地址不合法！");
        return;
      }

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
      this.showSave = false;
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

            if (res.data.connect) {
              this.$success({
                dangerouslyUseHTMLString: true,
                message: message,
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
    isShowOpenPort,
    isShowClosePort,
    isShowOpenSTP,
    isShowCloseSTP,
    isShowPortBindMac,
    isShowConfigStaticRoute,
    isShowSyncNTP,
    isShowConfigTrap,
    isShowCreateUser,
    isShowConfigSNMP,
    isShowAcl,
    isShowQos,
    isCurrent(field, label) {
      return label;
    },
  },
};
