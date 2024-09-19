import credentialService from '@/api/monitor/credentialService'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "@/app/components/protocols/utils/config";
import { protocolOptions } from "@/app/components/protocols/utils/constant";
import resourceList from './resourceList.vue';
import { protocol2Name, isShowTestBtn, snmp2SnmpVersion, hasUsernameProtocols, requireUsernameProtocols, hasPasswordProtocols, hasEnablePasswordProtocols, opcuaAuthTypes,opcuaSecurityPolicies,opcuaMessageSecurityModes, requirePortProtocols } from "./utils/config";
import { debounce } from "lodash";

export default {
  name: 'visitKeyEdit',
  components: {
    resourceMeta,
    resourceList,
    toolsDialog,
  },
  data() {
    const checkParamsPort = (rule, value, callback) => {
      const port = this.form.parameters.port;
      if (requirePortProtocols.includes(this.form.protocol)) {
        if (port == null || port == '') {
          callback(new Error('请输入端口'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    const checkParamsUsername = (rule, value, callback) => {
      if(requireUsernameProtocols.includes(this.form.protocol) || (this.form.protocol === 'snmp' && this.form.parameters.snmpVersion == '3') || (this.form.protocol === 'opcua' && this.form.parameters.opcuaAuthType == 2)) {
        if (value == null || value == '') {
          callback(new Error('请输入用户名'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    const checkParamsCommunity = (rule, value, callback) => {
      if(this.form.protocol === 'snmp' && this.form.parameters.snmpVersion == '2c') {
        if (value == null || value == '') {
          callback(new Error('请输入共同体名'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    return {
      root: "",
      properties: [],
      name: "",
      form: {
        conditions: [],
        description: "",
        flag: "",
        id: null,
        name: "",
        parameters: {},
        protocol: "snmp",
        resourceClass: ""
      },
      hasUsernameProtocols,
      requireUsernameProtocols,
      hasPasswordProtocols,
      hasEnablePasswordProtocols,
      requirePortProtocols,
      back: {},
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        protocol: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        'parameters.snmpVersion': [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        // resourceClass: [
        //   { required: true, message: '不能为空', trigger: 'blur' }
        // ],
        'parameters.username': [
          { validator: checkParamsUsername,trigger: 'change' }
        ],
        'parameters.port': [
          { validator: checkParamsPort, trigger: 'change' }
        ],
        'parameters.communityRead': [
          { required: true, validator: checkParamsCommunity, trigger: 'blur' }
        ],
        'parameters.opcuaAuthType': [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
        'parameters.opcuaSecurityPolicy': [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
        'parameters.opcuaMessageSecurityMode': [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
        'parameters.database': [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
        'parameters.resource': [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
      },
      act: getDefaultConfig(),
      protocolOptions,
      snmp2SnmpVersion,
      showResource: false,
      opcuaAuthTypes,
      opcuaSecurityPolicies,
      opcuaMessageSecurityModes
    }
  },
  computed: {
    ifShowTestBtn() {
      return isShowTestBtn(this.form.protocol);
    },
  },
  created() {
    this.name = this.$route.params.name
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'] )
      })
    })
  },
  watch: {
    "form.resourceClass": {
      handler(val) {
        if (val == null) {
          this.form.resourceClass = "Resource";
          return;
        }
        let res = this.__getMetaClass(val);
        this.properties.splice(0, this.properties.length);
        if (JSON.stringify(res.properties) == "{}") {
          this.$message.error(val + "里没有field值")
        }
        else {
          for (var key in res.properties) {
            if(key != "id" && key != "monitorTemplate" && key != "credential"){
              this.properties.push({ label: res.properties[key].label, value: res.properties[key].name });
            }
          }
        }
      }
    },
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  methods: {
    opcuaAuthTypeChange(val) {
      if (val !== 2) { //不是用户密码模式，则删除用户密码
        this.$set(this.form.parameters, "username", null);
        this.$set(this.form.parameters, "password", null);
      }
    },
    opcuaSecurityPolicyChange(val) {
      if (val === 'None') {
        this.opcuaMessageSecurityModes = [
          {value: 1, label: "无"}
        ];
        this.form.parameters.opcuaMessageSecurityMode = 1;
      } else {
        this.opcuaMessageSecurityModes = [
          {value: 2, label: "仅签名"},
          {value: 3, label: "签名且加密"},
        ];
        this.form.parameters.opcuaMessageSecurityMode = 3;
      }
    },
    getData() {
      return credentialService.get(this.name).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          let sto = this.__getMetaClass(this.form.resourceClass)
          this.properties.splice(0, this.properties.length)
          for (var key in sto.properties) {
            this.properties.push({ label: sto.properties[key].label, value: sto.properties[key].name });
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "visitKey",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "visitKey",
          },
          close: true,
        });
      }
    },
    goAdd() {
      this.$toPage({
        name: 'visitKeyAdd'
      });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.back = this.form

          if (!this.back.resourceClass) {
            this.back.resourceClass = "Resource";
          }

          credentialService.update(this.name, this.back).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              // this.$toPage({ name: 'visitKey' }, true)
              this.getData().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
            } else
              // this.$message.error(res.message)
              this.$errorTip(res.message)
          })
        } else {
          return false;
        }
      });
    },
    snmpVersionChange(val) {
      this.form.parameters = {}
      this.form.parameters.snmpVersion = val
    },
    openTest() {
      const name = protocol2Name[this.form.protocol];
      const config = name2Config(name);

      if (!config) return;

      if (name === "snmp_conn") {
        config.params.oid = "1.3.6.1.2.1.1.2.0";
        config.params.handlerType = 1;
        config.params.port = 161;
        config.props = {
          visitKeyItems: JSON.parse(JSON.stringify(this.form)),
        }
        config.visible = true;
        this.act = config;
      } else if (name === "ssh") {
        const { username: userName, password, port, protocol } = this.form.parameters;
        config.params.userName = userName;
        config.params.password = password;
        config.params.port = port;
        config.params.protocol = protocol;

        config.visible = true;
        this.act = config;
      } else if (name === "winrm") {
        const { username: userName, password, port } = this.form.parameters;
        config.params.userName = userName;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "wmic") {
        const { username: userName, password } = this.form.parameters;
        config.params.userName = userName;
        config.params.password = password;

        config.visible = true;
        this.act = config;
      } else if (name === "onvif") {
        const { username, password, port } = this.form.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;

        config.props.showVideo = false;
        config.props.showExcuteResult = true;
        config.props.showCredential = false;

        config.visible = true;
        this.act = config;
      } else if (name === "opcua") {
        const {username, password, port, protocol,opcuaAuthType,opcuaSecurityPolicy,opcuaMessageSecurityMode} = this.form.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;
        config.params.protocol = protocol;
        config.params.opcuaAuthType = opcuaAuthType;
        config.params.opcuaSecurityPolicy = opcuaSecurityPolicy;
        config.params.opcuaMessageSecurityMode = opcuaMessageSecurityMode;

        config.visible = true;
        this.act = config;
      } else if (name === "telnet") {
        const {username, password, port} = this.form.parameters;
        config.params.userName = username;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "mongodb") {
        const {username: username, password, database, port} = this.form.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;
        config.params.database = database;

        config.visible = true;
        this.act = config;
      } else if (name === "http") {
        const {username: username, password, port, resource} = this.form.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;
        config.params.resource = resource;

        config.visible = true;
        this.act = config;
      } else if (name === "jedis") {
        const {username: username, password, port} = this.form.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "jmx") {
        const {username: username, password, port} = this.form.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "mqtt") {
        const {username: username, password, port} = this.form.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "jdbc") {
        const {username: username, password, port, database, resource} = this.form.parameters;
        config.params.username = username;
        config.params.password = password;
        config.params.port = port;
        config.params.database = database;
        config.params.resource = resource;

        config.visible = true;
        this.act = config;
      }
    },
  },
};
