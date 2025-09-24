import resourceMeta from '@/app/components/meta/resource/index.vue'
import metricsService from '@/api/monitor/metricsService.js';
import enumSelect from '@/app/components/enum/select';

export default {
  name: 'metricsAdd',
  components: {
    resourceMeta,
    enumSelect
  },
  data() {
    return {
      root: "",
      form: {
        name: '',
        label: '',
        flag: '1',
        resourceClass: '',
        type: 'struct',
        description: '',
        items: [],
      },
      rules: {
        name: [
          {required: true, message: '指标标识不能为空', trigger: 'blur'}
        ],
        items: [
          {required: true, message: '指标项至少填写一项', trigger: 'blur'}
        ]
      },
      tableConfig: {
        selectMode: false,
        columns: [
          {name: "name", label: "指标项标识", width: 100, type: 'input', isRequired: true, sortable: false},
          {name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false},
          {
            name: "dataType",
            label: "数据类型",
            width: 110,
            widthFixed: true,
            type: 'template',
            isRequired: true,
            sortable: false
          },
          {name: "dict", label: "枚举", width: 180, widthFixed: true, type: 'template', sortable: false},
          // { name: "isCounter", label: "计算类型", width: 100, type: 'template', isRequired: true, sortable: false },
          {name: "unit", label: "单位", width: 120, widthFixed: true, type: 'template', sortable: false},
          {name: "isConfig", label: "配置项", width: 70, widthFixed: true, type: 'template', sortable: false},
          {name: "isPerformance", label: "性能项", width: 70, widthFixed: true, type: 'template', sortable: false},
        ],
        operation: {
          actions: [{name: "delete", label: "删除", icon: "delete", act: this.delOption}]
        },
        sort: {},
      },
      tableConfigCollection: {
        selectMode: false,
        columns: [
          {name: "name", label: "指标项标识", width: 100, type: 'input', isRequired: true, sortable: false},
          {name: "label", label: "指标项名称", width: 100, type: 'input', sortable: false},
          {name: "isKey", label: "唯一", width: 60, widthFixed: true, type: 'template', sortable: false},
          {
            name: "dataType",
            label: "数据类型",
            width: 110,
            widthFixed: true,
            type: 'template',
            isRequired: true,
            sortable: false
          },
          {name: "dict", label: "枚举", width: 180, widthFixed: true, type: 'template', sortable: false},
          // { name: "isCounter", label: "计算类型", width: 100, type: 'template', isRequired: true, sortable: false },
          {name: "unit", label: "单位", width: 120, widthFixed: true, type: 'input', sortable: false},
          {name: "isConfig", label: "配置项", width: 70, widthFixed: true, type: 'template', sortable: false},
          {name: "isPerformance", label: "性能项", width: 70, widthFixed: true, type: 'template', sortable: false},
        ],
        operation: {
          actions: [{name: "delete", label: "删除", icon: "delete", act: this.delOption}]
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
      dialogProgramVisible: false,
      initialData: null,
    }
  },
  created() {
    this.form.resourceClass = this.$route.params.selectClass
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },

  methods: {
    goback() {
      if (JSON.stringify(this.form) !== this.initialData) {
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
            if (val.dataType == null || val.dataType == '') {
              this.$message({
                message: '有数据类型漏选',
                type: 'warning',
              })
              return false
            }
            if (val.isCounter == null) {
              this.$message({
                message: '有计算类型漏选',
                type: 'warning',
              })
              return false
            }
            if (val.isConfig == null && val.isPerformance == null) {
              this.$message({
                message: '配置项和性能项至少要配置一项',
                type: 'warning',
              })
              return false
            }
            if (val.dataType == 'enum') {
              if (val.dict == null || val.dict == '') {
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
            if (val.label == null || val.label == '') {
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
          if (this.form.type === "collection" && !this.form.items.some(item => item.isKey)) {
            this.$message({
              message: '多实例指标要求至少存在一个"唯一"的索引指标项',
              type: 'warning',
            });
            return false;
          }


          if (this.form.label == '') {
            this.form.label = this.form.name
          }

          metricsService.saveMetrics(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });

              this.$toPage({
                name: 'metricsEdit',
                query: {
                  selectClass: this.form.resourceClass
                },
                params: {
                  id: res.data.id
                }
              }, true)
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    createItems() {
      this.form.items.push({
        name: '',
        label: '',
        isKey: this.form.type == 'struct' ? false : undefined,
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
  },
};
