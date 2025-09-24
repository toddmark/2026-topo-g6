import programService from "@/api/monitor/programService";
import metricsService from '@/api/monitor/metricsService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue';
import enumSelect from '@/app/components/enum/select';
import { debounce } from "lodash";

import toolsDialog from "../program/protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "../program/protocols/utils/config";
import { protocol2Name, isShowTestBtn } from "../program/utils/config";

export default {
  name: 'metricsEdit',
  components: {
    resourceMeta,
    toolsDialog,
    enumSelect
  },
  data() {
    return {
      root: "",
      form: {
        id: '',
        name: '',
        label: '',
        flag: '1',
        resourceClass: '',
        type: '',
        description: '',
        items: [],
      },
      programData: null,
      rules: {
        name: [
          { required: true, message: '指标标识不能为空', trigger: 'blur' }
        ],
        items: [
          { required: true, message: '指标项至少填写一项', trigger: 'blur'  }
        ]
      },
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "指标项标识", width: 100, type: 'input', isRequired: true, sortable: false },
          { name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false },
          { name: "dataType", label: "数据类型", width: 110, widthFixed:true, type: 'template', isRequired: true, sortable: false },
          { name: "dict", label: "枚举", width: 180, widthFixed:true, type: 'template', sortable: false },
          // { name: "isCounter", label: "计算类型", width: 100, type: 'template', isRequired: true, sortable: false },
          { name: "unit", label: "单位", width: 120, widthFixed:true, type: 'template', sortable: false },
          { name: "isConfig", label: "配置项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "isPerformance", label: "性能项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        ],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.delOption , validate:(row, index) => {
            return row.flag != "0";
          }  }]
        },
        sort: {},
      },
      tableConfigCollection: {
        selectMode: false,
        columns: [
          { name: "name", label: "指标项标识", width: 100, type: 'input', isRequired: true, sortable: false },
          { name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false },
          { name: "isKey", label: "唯一", width: 60, widthFixed:true, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 110, widthFixed:true, type: 'template', isRequired: true, sortable: false },
          { name: "dict", label: "枚举", width: 180, widthFixed:true, type: 'template', sortable: false },
          // { name: "isCounter", label: "计算类型", width: 100, type: 'template', isRequired: true, sortable: false },
          { name: "unit", label: "单位", width: 120, widthFixed:true, type: 'template', sortable: false },
          { name: "isConfig", label: "配置项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "isPerformance", label: "性能项", width: 70, widthFixed:true, type: 'template', sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        ],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.delOption, validate:(row, index) => {
            return row.flag != "0";
          }  }]
        },
        sort: {},
      },
      is_counter_options: [{
        label: '直接获取',
        value: false
      }, {
        label: '运算',
        value: true
      }],
      programTableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "程序标识", width: 100 },
          { name: "label", label: "程序名称", width: 120, type: "router", router: { name: "programDetail", params: "id" } },
          { name: "type", label: "语言", type: "enum", enum: "monitor_program_type", width: 100 },
          { name: "description", label: "描述", width: 150, sortable: false},
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },
        ],
        operation: {
          width: 70,
          actions: [
            {
              name: "test", label: "测试", icon: "&#xe690", act: this.handleTest, validate: (row, index) => {
                return isShowTestBtn(row.type);
              }
            },
            { name: "eye-open", label: "查看", icon: "eye-open", act: this.showFilterExpressDialog }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      filterExpressVisible: false,
      filterConditions: null,
      queryResourceClass: '',
      act: getDefaultConfig(),
      columnOptions: []
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        const metaLabel = this.__getMetaLabel(this.$route.params.selectClass)
        this.$updateVisitedView({
          path,
          subTitle: metaLabel + val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.queryResourceClass = this.$route.params.selectClass
    this.form.id = this.$route.params.id
    this.getById().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'] )
      })
    })
  },

  methods: {
    getById() {
      return new Promise((resolve, reject) => {
        metricsService.getMetrics(this.form.id).then(res => {
          if(res.status == 200) {
            this.form = res.data
            programService.getProgramByResourceClassAndName(this.queryResourceClass, this.form.name).then(res => {
              if (res.status === 200) {
                this.programData = res.data
                resolve()
              } else {
                reject()
                this.$errorTip(res.message)
              }
            })
          } else {
            reject()
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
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
              name: "metrics",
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
            name: "metrics",
          },
          close: true,
        });
      }
    },
    metricsAdd() {
      this.$toPage({
        name: 'metricsAdd',
        query: {
          selectClass: this.queryResourceClass
        }
      });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          var numReg = /^[a-zA-Z0-9_]+$/
          var numRe = new RegExp(numReg)
          if (this.form.name != '' && !numRe.test(this.form.name)) {
            this.$message({
              message: '指标标识必须为英文、下划线或数字',
              type: 'warning',
            })
            return false
          }
          if (this.form.name != '' && /^\d/.test(this.form.name)) {
            this.$message({
              message: '指标标识不能以数字开头',
              type: 'warning',
            })
            return false
          }
          if (this.form.name != '' && /^\_/.test(this.form.name)) {
            this.$message({
              message: '指标标识不能以下划线开头',
              type: 'warning',
            })
            return false
          }
          if (this.form.name != '' && (this.form.name.length < 3 || this.form.name.length > 20)) {
            this.$message({
              message: '指标标识长度3-20个字符',
              type: 'warning',
            })
            return false
          }
          if (this.form.items.length == 0) {
            this.$message({
              message: '请填写至少一个指标项',
              type: 'warning',
            });
            return false;
          }
          let optionName = []
          // let optionLabel = []
          for (let val of this.form.items.values()) {
            optionName.push(val.name)
            // optionLabel.push(val.label)
            if (val.name == null || val.name == '') {
              this.$message({
                message: '有指标项标识漏填',
                type: 'warning',
              })
              return false
            }
            if(val.dataType == null || val.dataType == '') {
              this.$message({
                message: '有数据类型漏选',
                type: 'warning',
              })
              return false
            }
            if(val.isCounter == null) {
              this.$message({
                message: '有计算类型漏选',
                type: 'warning',
              })
              return false
            }
            if(val.isConfig == null && val.isPerformance == null) {
              this.$message({
                message: '配置项和性能项至少要配置一项',
                type: 'warning',
              })
              return false
            }
            if(val.dataType == 'enum') {
              if(val.dict == null || val.dict == '') {
                this.$message({
                  message: '有枚举值漏选',
                  type: 'warning',
                })
                return false
              }
            }

            if (val.name != '' && !numRe.test(val.name)) {
              this.$message({
                message: '指标项标识必须为英文、下划线或数字',
                type: 'warning',
              })
              return false
            }
            if (val.name != '' && /^\d/.test(val.name)) {
              this.$message({
                message: '指标项标识不能以数字开头',
                type: 'warning',
              })
              return false
            }
            if (val.name != '' && /^\_/.test(val.name)) {
              this.$message({
                message: '指标项标识不能以下划线开头',
                type: 'warning',
              })
              return false
            }
            if(val.label == null || val.label == '') {
              val.label = val.name
            }

            if (val.dataType === 'percent') {
              val.rawType = 'float';
            } else if (val.dataType === 'enum') {
              if(this.$store.getters.dictionaryInfo[val.dict].dataType === 'number'){
                val.rawType = 'integer';
              }else{
                val.rawType = 'string';
              }
            } else {
              val.rawType = val.dataType;
            }
          }

          let new_optionName = Array.from(new Set(optionName))
          // let new_optionLabel = Array.from(new Set(optionLabel))
          if (new_optionName.length != this.form.items.length) {
            this.$message({
              message: '有指标项标识重复',
              type: 'warning',
            });
            return false;
          }

          //校验多实例指标，至少存在一个指标项是唯一的可以做为索引
          if (this.form.type === "collection" && !this.form.items.some(item=>item.isKey)) {
            this.$message({
              message: '多实例指标要求至少存在一个"唯一"的索引指标项',
              type: 'warning',
            });
            return false;
          }

          if (this.form.label == '') {
            this.form.label = this.form.name
          }
          if(this.form.resourceClass != this.queryResourceClass) {
            metricsService.inheritMetrics(this.form.id, this.queryResourceClass).then(resp => {
              if(resp.status === 200) {
                let params = resp.data
                params.label = this.form.label
                params.description = this.form.description
                params.items = this.form.items
                metricsService.editMetrics(params).then(res => {
                  if (res.status === 200) {
                    this.$message({
                      message: "保存成功",
                      type: 'success'
                    });
                    this.$toPage({
                      name: 'metricsEdit',
                      params: {
                        selectClass: res.data.resourceClass,
                        id: res.data.id
                      }
                    }, true)
                  } else {
                    // this.$message.error(res.message);
                    this.$errorTip(res.message)
                  }
                })
              } else {
                this.$errorTip('继承失败:'+resp.message);
              }
            })
          } else {
            let params = JSON.parse(JSON.stringify(this.form))
            params.resourceClass = this.queryResourceClass
            metricsService.editMetrics(params).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: "保存成功",
                  type: 'success'
                });
                // this.$toPage({ name: 'metrics' }, true)
                this.form.id = res.data.id
                this.getById().then(() => {
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                })
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          }
        } else {
          return false;
        }
      });
    },
    createItems() {
      this.form.items.push({
        name: '',
        label: '',
        isKey: this.form.type == 'struct'? false: undefined,
        dataType: 'string',
        isCounter: false,
        unit: '',
        isConfig: true,
        isPerformance: true,
        flag: "1",
        description: ''
      })
    },
    delOption(row, index) {
      // if (row.optionType == '1') {
      //   this.$message({
      //     message: '系统标识数据，不能删除',
      //     type: 'warning'
      //   });
      //   return
      // }
      this.form.items.splice(index, 1)
    },
    handleTest(row) {
      row = {...row};
      const name = protocol2Name[row.type];
      const config = name2Config(name);

      if (!config) return;

      if (name === "snmp") {
        row.protocol = row.type;
        config.params.scriptContent = row.script;
        config.params.parameters.snmpVersion = "2c";
        config.props = {
          visitKeyItems: JSON.parse(JSON.stringify(row)),
        }
        config.visible = true;
        this.act = config;
      } else if (name === "ssh") {
        config.params.scriptContent = row.script;
        config.visible = true;
        this.act = config;
      }
    },
    showFilterExpressDialog(row, index) {
      if(row.condition) {
        this.filterConditions = JSON.parse(row.condition)
        this.columnOptions = []
        let res = this.__getMetaClass(row.resourceClass)
        if (JSON.stringify(res.properties) == "{}") {
          this.$message.error(this.newMetricsForm.resourceClass + "里没有field值")
        } else {
          for (var key in res.properties) {
            this.columnOptions.push({ label: res.properties[key].label, value: res.properties[key].name })
          }
        }
      } else {
        this.filterConditions = null
        this.columnOptions = []
      }
      this.filterExpressVisible = true
    }
  },
};
