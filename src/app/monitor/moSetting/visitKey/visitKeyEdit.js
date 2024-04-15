import credentialService from '@/api/monitor/credentialService'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "@/app/components/protocols/utils/config";
import { protocolOptions } from "@/app/components/protocols/utils/constant";
import resourceList from './resourceList.vue';
import { protocol2Name, isShowTestBtn, snmp2SnmpVersion, hasUsernameProtocols, hasPasswordProtocols } from "./utils/config";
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
      if(this.form.protocol === 'ssh' || this.form.protocol === 'snmp' || this.form.protocol === 'jdbc') {
        if (value == null || value == '') {
          callback(new Error('请输入端口'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    }
    const checkParamsUsername = (rule, value, callback) => {
      if(hasUsernameProtocols.includes(this.form.protocol) || (this.form.protocol === 'snmp' && this.form.parameters.snmpVersion == '3')) {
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
        conditions: {},
        description: "",
        flag: "",
        id: null,
        name: "",
        parameters: {},
        protocol: "",
        resourceClass: ""
      },
      hasUsernameProtocols,
      hasPasswordProtocols,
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
          { required: true, validator: checkParamsUsername,trigger: 'blur' }
        ],
        'parameters.port': [
          { required: true, validator: checkParamsPort, trigger: 'blur' }
        ],
        'parameters.communityRead': [
          { required: true, validator: checkParamsCommunity, trigger: 'blur' }
        ],
      },
      act: getDefaultConfig(),
      protocolOptions,
      snmp2SnmpVersion,
      showResource: false,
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
    getData() {
      return credentialService.get(this.name).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          this.form.resourceClass = "Resource";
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
          this.$toPage({
            name: 'visitKey'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'visitKey'
        }, true)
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
    protocolChange(val) {
      this.form.parameters = {}
      this.$set(this.form.parameters, 'snmpVersion', void 0)
      if(val === 'ssh') {
        this.form.parameters.port = '22'
        this.form.parameters.protocol = '-1'
      } else if(val === 'snmp') {
        this.form.parameters.port = '161'
        // const snmpVersion = snmp2SnmpVersion[val];
        this.form.parameters.snmpVersion = '2c';
      } else if (val === 'jdbc') {
        this.form.parameters.port = '3306'
      } else if (val === 'winrm') {
        this.form.parameters.port = '5985'
      } else {
        this.form.parameters.port = null
      }
    },
    openTest() {
      const name = protocol2Name[this.form.protocol];
      const config = name2Config(name);

      if (!config) return;

      if (name === "snmp") {
        config.tool.label = "SNMP测试";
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
        const { username, password } = this.form.parameters;
        config.params.username = username;
        config.params.password = password;

        config.props.showVideo = false;
        config.props.showExcuteResult = true;

        config.visible = true;
        this.act = config;
      }
    },
  },
};