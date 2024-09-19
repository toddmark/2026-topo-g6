import credentialService from '@/api/monitor/credentialService'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import {getDefaultConfig, name2Config} from "@/app/components/protocols/utils/config";
import {protocolOptions} from "@/app/components/protocols/utils/constant";
import adaptList from './adaptList.vue';
import {
  protocol2Name,
  isShowTestBtn,
  snmp2SnmpVersion,
  hasUsernameProtocols,
  hasPasswordProtocols,
  hasEnablePasswordProtocols,
  opcuaAuthTypes,
  opcuaSecurityPolicies,
  opcuaMessageSecurityModes
} from "./utils/config";
import {debounce} from "lodash";

export default {
  name: 'visitKeyDetail',
  components: {
    resourceMeta,
    toolsDialog,
    adaptList
  },
  data() {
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
        resourceClass: "",
      },
      hasUsernameProtocols,
      hasPasswordProtocols,
      hasEnablePasswordProtocols,
      act: getDefaultConfig(),
      protocolOptions,
      snmp2SnmpVersion,
      // showResource: false,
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
    this.getData()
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
        } else {
          for (var key in res.properties) {
            this.properties.push({label: res.properties[key].label, value: res.properties[key].name});
          }
        }
      }
    },
    "form.name": {
      handler: debounce(function (val) {
        const {path} = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  methods: {
    getData() {
      credentialService.get(this.name).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          let sto = this.__getMetaClass(this.form.resourceClass)
          this.properties.splice(0, this.properties.length)
          for (var key in sto.properties) {
            this.properties.push({label: sto.properties[key].label, value: sto.properties[key].name});
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "visitKey",
        },
        close: true,
      });
    },
    goEdit() {
      this.$toPage({
        name: 'visitKeyEdit',
        params: {
          name: this.name
        }
      }, true)
    },
    goAdd() {
      this.$toPage({
        name: 'visitKeyAdd'
      });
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
        const {username: userName, password, port, protocol} = this.form.parameters;
        config.params.userName = userName;
        config.params.password = password;
        config.params.port = port;
        config.params.protocol = protocol;

        config.visible = true;
        this.act = config;
      } else if (name === "winrm") {
        const {username: userName, password, port} = this.form.parameters;
        config.params.userName = userName;
        config.params.password = password;
        config.params.port = port;

        config.visible = true;
        this.act = config;
      } else if (name === "wmic") {
        const {username: userName, password} = this.form.parameters;
        config.params.userName = userName;
        config.params.password = password;

        config.visible = true;
        this.act = config;
      } else if (name === "onvif") {
        const {username, password, port} = this.form.parameters;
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
        const {username: username, password, port, database} = this.form.parameters;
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
    showAdaptList() {
      this.$refs.adaptListRef.toggleVisible()
    }
  },
};
