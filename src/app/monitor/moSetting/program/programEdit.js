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
import indicatorSelect from "@/app/components/indicator/select/index.vue";

export default {
  name: 'programEdit',
  components: {
    Snmp,
    Shell,
    Sql,
    Opcua,
    resourceMeta,
    toolsDialog,
    indicatorSelect
  },
  data() {
    const checkName = (rule, value, callback) => {
      if (value === null || value === '') {
        callback(new Error('请输入程序标识'));
      } else {
        var numReg = /^[a-zA-Z0-9_]+$/
        var numRe = new RegExp(numReg)
        if (!numRe.test(value)) {
          callback(new Error('标识必须为英文、下划线或数字'));
        }
        if(!/^[a-zA-Z]/.test(value)) {
          callback(new Error('标识必须以字母开头'));
        }
        if (value.length < 3 || value.length > 20) {
          callback(new Error('标识长度是3-20位'));
        }
        callback();
      }
    }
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
      newMetricsForm: {
        resourceClass: null,
        resourceLabel: '',
        indicator: null,
        indicatorLabel: ''
      },
      newMetricsRules: {
        resourceClass: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        indicator: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      rules: {
      },
      baseRules: {
        name: [
          { required: true, validator: checkName, trigger: 'blur' }
        ],
        type: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      newMetricsVisible: false,
      indicatorTableConfig: {
        selectMode: "single",
        columns: [
          { name: "name", label: "指标标识", width:100},
          { name: "label", label: "指标名称", width:120, type:"template" },
          { name: "type", label: "指标分类", type:"enum", enum: "monitor_indicator_type", width:80},
          { name: "resourceClass", label: "来源", type: 'meta', search: false, width:80},
          { name: "description", label: "描述", width:150, sortable:false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      indicatorPage: [],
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
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form', 'newMetricsForm'] )
      })
    })
  },
  methods: {
    receive(val) {
      this.form.script = val
    },
    getData() {
      return new Promise((resolve, reject) => {
        programService.getProgramInfo(this.id).then(res => {
          if (res.status === 200) {
            this.form = res.data ? res.data : {}
            this.form.programIndicatorDataList = res.data.programIndicatorDataList? res.data.programIndicatorDataList: []
            this.createRules()
            if(this.form.programIndicatorDataList.length > 0) {
              const ps = []
              this.form.programIndicatorDataList.forEach((item, index) => {
                const p = metricsService.getMetricsByResourceClassAndName(item.resourceClass, item.indicator).then(res => {
                  if (res.status === 200) {
                    const metrics = res.data
                    this.$set(item, 'indicatorLabel', metrics.label)
                    // item.indicatorLabel = metrics.label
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
                ps.push(p)
                if(!this.properties[item.resourceClass]) {
                  this.properties[item.resourceClass] = []
                  let res = this.__getMetaClass(item.resourceClass);
                  if (JSON.stringify(res.properties) == "{}") {
                    this.$message.error(item.resourceClass + "里没有field值")
                  } else {
                    for (var key in res.properties) {
                      let p = res.properties[key];
                      this.properties[item.resourceClass].push({ label: p.label, value: p.name, type: p.dataType })
                    }
                  }
                }
              })
              Promise.allSettled(ps).then(resolve, reject)
            } else {
              resolve()
            }
          } else {
            reject()
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      })
    },
    createRules() {
      this.rules = {...this.baseRules}
      if(this.form.programIndicatorDataList.length > 0) {
        this.form.programIndicatorDataList.forEach((item, index) => {
          this.rules['programIndicatorDataList.'+index+'.conditions'] = [
            { required: false, validator: this.validateConditions, trigger: 'change' }
          ]
        })
      }
    },
    validateConditions(rule, value, callback) {
      if(value && value.filters && value.filters.length > 0) {
        this._filterPanelValidator({expressions: value, columnName: '属性名称', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
      }
      callback();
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
              name: "program",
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
            name: "program",
          },
          close: true,
        });
      }
    },
    goAdd() {
      this.$toPage({
        name: 'programAdd'
      });
    },
    save() {
      if(this.form.type == 'snmp') {
        this.$refs.snmp.validate(v => {
          this.doSave(v)
        })
      } else if(this.form.type == 'shell') {
        this.$refs.shell.validate(v => {
          this.doSave(v)
        })
      } else if(this.form.type == 'opcua') {
        this.$refs.opcua.validate(v => {
          this.doSave(v)
        })
      } else {
        this.$refs.sql.validate(v => {
          this.doSave(v)
        })
      }
    },
    doSave(v) {
      this.$refs.form.validate((valid) => {
        if (v && valid) {
          let optionName = []
          let optionLabel = []
          for (let val of this.form.parameters.params.values()) {
            optionName.push(val.name)
            optionLabel.push(val.label)
            if (val.label == null || val.name == null || val.label == '' || val.name == '') {
              this.$message({
                message: '有选项值或选项名称漏填',
                type: 'warning',
              });
              return false
            }
          }
          let new_optionName = Array.from(new Set(optionName))
          let new_optionLabel = Array.from(new Set(optionLabel))
          if (new_optionName.length != this.form.parameters.params.length
            || new_optionLabel.length != this.form.parameters.params.length) {
            this.$message({
              message: '有选项值或选项名称重复',
              type: 'warning',
            });
            return false;
          }
          if (this.form.script == '') {
            this.$message({
              message: '请输入脚本',
              type: 'warning',
            });
            return false;
          }
          if (this.form.label == '') {
            this.form.label = this.form.name
          }

          programService.editProgram(this.id, this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              // this.$toPage({ name: 'program' }, true)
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
    newMetrics() {
      this.newMetricsVisible = true
      this.newMetricsForm = {
        resourceClass: null,
        resourceLabel: '',
        indicator: null,
        indicatorLabel: ''
      }
    },
    getIndicatorList(config) {
      if(!config) {
        config = {filters: []}
      }
      config['selectClass'] = this.newMetricsForm.resourceClass
      metricsService.queryMetricsList(config).then(res => {
        if(res.status == 200) {
          this.indicatorPage = res.data.rows
          this.indicatorTableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    confirmNewMetrics() {
      this.$refs.newMetricsForm.validate((valid) => {
        if (valid) {
          if(this.form.programIndicatorDataList.findIndex(i => i.resourceClass+'#'+i.indicator === this.newMetricsForm.resourceClass+'#'+this.newMetricsForm.indicator) > -1) {
            this.$message({
              message: `指标${this.newMetricsForm.indicatorLabel}已经存在，不允许重复添加`,
              type: 'warning',
            });
            return false
          }
          this.form.programIndicatorDataList.push({
            resourceClass: this.newMetricsForm.resourceClass,
            resourceLabel: this.newMetricsForm.resourceLabel,
            indicatorLabel: this.newMetricsForm.indicatorLabel,
            indicator: this.newMetricsForm.indicator,
            conditions: {}
          })
          this.$set(this.switchStatus, this.newMetricsForm.resourceClass+ '#' +this.newMetricsForm.indicator, false)
          if(!this.properties[this.newMetricsForm.resourceClass]) {
            this.properties[this.newMetricsForm.resourceClass] = []
            let res = this.__getMetaClass(this.newMetricsForm.resourceClass)
            if (JSON.stringify(res.properties) == "{}") {
              this.$message.error(this.newMetricsForm.resourceClass + "里没有field值")
            } else {
              for (var key in res.properties) {
                let p = res.properties[key];
                this.properties[this.newMetricsForm.resourceClass].push({ label: p.label, value: p.name, type:p.dataType })
              }
            }
          }
          this.createRules()
          this.newMetricsVisible = false
        } else {
          return false;
        }
      })
    },
    deleteIndicator(item, index) {
      this.form.programIndicatorDataList.splice(index, 1)
      this.$delete(this.switchStatus, item.resourceClass+'#'+item.indicator)
      this.createRules()
    },
    resourceClassChange(val) {
      this.newMetricsForm.resourceLabel = val
    },
    onIndicatorLoad(info){
      if(info != null){
        this.newMetricsForm.indicator = info.name;
        this.newMetricsForm.indicatorLabel = info.label
        metricsService.getMetrics(info.id).then(res => {
          if(res.status == 200) {
            this.columns = res.data.items;
          } else {
            this.$errorTip(res.message);
          }
        });
      }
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
