import programService from '@/api/monitor/programService'
import metricsService from '@/api/monitor/metricsService'
import Shell from './programItems/shell.vue'
import Snmp from './programItems/snmp.vue'
import Sql from './programItems/sql.vue'
import Opcua from './programItems/opcua.vue'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import toolsDialog from "./protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "./protocols/utils/config";
import { protocol2Name, isShowTestBtn } from "./utils/config";
import { isScriptHasVariable } from "./utils/index";
import { debounce } from "lodash";

export default {
  name: 'programDetail',
  components: {
    Snmp,
    Shell,
    Sql,
    Opcua,
    resourceMeta,
    toolsDialog,
  },
  data() {
    return {
      id: null,
      root: "",
      properties: {},
      form: {
        id: null,
        name: "",
        label: "",
        type: "",
        script: "",
        attachment: "",
        parameters: {
          params: []
        },
        flag: "",
        description: "",
        programIndicatorDataList: []
      },
      switchStatus: {},
      act: getDefaultConfig(),
    }
  },
  computed: {
    ifShowTestBtn() {
      return isShowTestBtn(this.form.type);
    },
  },
  watch: {
    "form.label": {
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
  created() {
    this.id = this.$route.params.id
    this.getData()
  },
  methods: {
    getData() {
      programService.getProgramInfo(this.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          this.form.programIndicatorDataList = res.data.programIndicatorDataList? res.data.programIndicatorDataList: []
          if(this.form.programIndicatorDataList.length > 0) {
            this.form.programIndicatorDataList.forEach(item => {
              metricsService.getMetricsByResourceClassAndName(item.resourceClass, item.indicator).then(res => {
                if (res.status === 200) {
                  const metrics = res.data
                  item.indicatorLabel = metrics.label
                  if(!item.conditions || !item.conditions.filters || item.conditions.filters.length === 0) {
                    this.$set(this.switchStatus, item.resourceClass+'#'+item.indicator, false)
                  } else {
                    this.$set(this.switchStatus, item.resourceClass+'#'+item.indicator, true)
                  }
                } else {
                  // this.$message.error(res.message);
                  this.$errorTip(res.message)
                }
              })
              if(!this.properties[item.resourceClass]) {
                this.properties[item.resourceClass] = []
                let res = this.__getMetaClass(item.resourceClass);
                if (JSON.stringify(res.properties) == "{}") {
                  this.$message.error(item.resourceClass + "里没有field值")
                } else {
                  for (var key in res.properties) {
                    this.properties[item.resourceClass].push({ label: res.properties[key].label, value: res.properties[key].name })
                  }
                }
              }
            })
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
          name: "program",
        },
        close: true,
      });
    },
    goEdit() {
      this.$toPage({
        name: 'programEdit',
        params: {
          id: this.form.id
        }
      }, true)
    },
    goAdd() {
      this.$toPage({
        name: 'programAdd'
      });
    },
    switchIndicator(item) {
      if(!Object.hasOwn(this.switchStatus, item.resourceClass+'#'+item.indicator)) {
        this.$set(this.switchStatus, item.resourceClass+'#'+item.indicator, false)
      } else {
        this.switchStatus[item.resourceClass+'#'+item.indicator] = !this.switchStatus[item.resourceClass+'#'+item.indicator]
      }
    },
    openTest() {
      const form = { ...this.form };
      const name = protocol2Name[form.type];
      const config = name2Config(name);

      if (!config) return;

      if (name === "snmp") {
        if (isScriptHasVariable({ script: form.script })) {
          return this.$errorTip("采集脚本含有变量，测试不可用。");
        }
        form.protocol = form.type;
        config.params.scriptContent = form.script;
        config.params.parameters.snmpVersion = "2c";
        config.props = {
          visitKeyItems: JSON.parse(JSON.stringify(form)),
        }
        config.visible = true;
        this.act = config;
      } else if (name === "ssh") {
        config.params.scriptContent = form.script;
        config.visible = true;
        this.act = config;
      } else if (name === "opcua") {
        config.params.scriptContent = form.script;
        config.visible = true;
        this.act = config;
      }
    },
  },
};
