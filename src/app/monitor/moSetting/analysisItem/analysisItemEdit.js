import resourceMeta from '@/app/components/meta/resource/index.vue'
import indicatorSelect from "@/app/components/indicator/select/index.vue";
import metricsService from '@/api/monitor/metricsService.js';
import analysisItemService from '@/api/monitor/analysisItemService.js';
import { debounce } from "lodash";

export default {
  name: 'analysisItemEdit',
  components: {
    resourceMeta,
    indicatorSelect
  },
  props: {
    meta: {
      type: String
    },
  },
  data() {
    const validateExpressions = (rule, value, callback) => {
      this._filterPanelValidator({expressions: value, columnName: '指标项名称', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
    };
    return {
      root: "",
      form: {
        id: '',
        label: "",
        resourceClass: "",
        type: "INDICATOR",
        multiIndicatorFilters: [],
        indicator: "",
        multiIndicator: false,
        items: [],
        checkedIndicatorItems: [],
      },
      columns: [],
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        indicator: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        checkedIndicatorItems: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        // multiIndicatorFilters: [
        //   { required: true, validator: validateExpressions, trigger: 'change'  }
        // ],
      },
      indicatorItemsOptions: [],
      showfilterPanel: true,
      ascComparisonOptions: [{
        label: '大于',
        value: 'GT'
      }, {
        label: '大于等于',
        value: 'GE'
      }, {
        label: '等于',
        value: 'EQ'
      }],
      descComparisonOptions: [{
        label: '小于',
        value: 'LT'
      }, {
        label: '小于等于',
        value: 'LE'
      }, {
        label: '等于',
        value: 'EQ'
      }],
      enumComparisonOptions: [{
        label: '等于',
        value: 'EQ'
      }, {
        label: '不等于',
        value: 'NE'
      }],
      levelOptions: [{
        label: '高级',
        value: 'HIGH',
        color: '#E52626'
      }, {
        label: '中级',
        value: 'MED',
        color: '#FF8A00 '
      }, {
        label: '低级',
        value: 'LOW',
        color: '#39ADFF '
      }],
      indicatorOptions: [],
      formItemsObj: {},
      indicatorFiltersExpression: null
    }
  },
  created() {
    this.form.id = this.$route.params.id
    this.getDetail().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form', 'indicatorFiltersExpression'] )
      })
    })
  },
  methods: {
    getDetail() {
      this.form.checkedIndicatorItems = []
      this.formItemsObj = {}
      return new Promise((resolve, reject) => {
        analysisItemService.getAnalysisItem(this.form.id).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.$set(this.form, 'checkedIndicatorItems', [])
            this.indicatorFiltersExpression = {filters: this.form.multiIndicatorFilters}
            this.fetchIndicators() // 这一步不需要等待
            this.form.items.forEach(item => {
              this.$set(this.formItemsObj, item.item, {
                tableConfig: {
                  selectMode: false,
                  columns: [
                    {name: "level", label: "等级", width: 100, type: 'template', sortable: false},
                    {name: "comparison", type: "template", label: "比较符", width: 100, sortable: false},
                    {name: "params", label: "阈值", width: 100, type: 'template', maxlength: 255, sortable: false},
                  ],
                  sort: {},
                },
                levels: item.levels.filter(level => level.enable).map(level => level.level)
              })
              if(item.enable) {
                this.form.checkedIndicatorItems.push(item.item)
              }
            })
            this.indicatorItemsOptions = this.form.items.map(item => ({
              label: item.label,
              name: item.item,
              seq: item.seq
            })).sort((a, b) => a.seq - b.seq)
            if(this.form.indicator) {
              metricsService.getMetrics(this.form.indicatorObj.id).then(res => {
                if(res.status == 200) {
                  this.columns = res.data.items
                  resolve()
                } else {
                  reject()
                  // this.$message.error(res.message);
                  this.$errorTip(res.message)
                }
              })
            }
          } else {
            reject()
            this.$errorTip(res.message)
          }
        })
      })
    },
    indicatorChange(val) {
      if(!val) {
        this.form.checkedIndicatorItems = []
        this.formItemsObj = {}
        this.form.items = []
        this.form.multiIndicatorFilters = []
        this.columns = []
        this.form.multiIndicator = false
        this.indicatorFiltersExpression = null
        this.showfilterPanel = false
        this.$nextTick(() => {
          this.showfilterPanel = true
        })
        return
      }
      const indicator = this.indicatorOptions.find(ind => ind.value === val)
      this.form.multiIndicator = indicator.indicator.type === 'collection'
      this.columns = indicator.indicator.items
      this.form.checkedIndicatorItems = []
      this.formItemsObj = {}
      this.form.items = []
      this.form.multiIndicatorFilters = []
      this.indicatorFiltersExpression = null
      this.showfilterPanel = false
        this.$nextTick(() => {
          this.showfilterPanel = true
        })
      analysisItemService.getAnalysisItemConfigItemsByMetaClassAndIndicator(this.form.resourceClass, val).then(res => {
        if (res.status == 200) {
          const data = res.data
          this.form.items = data
          this.form.items.forEach(item => {
            this.$set(this.formItemsObj, item.item, {
              tableConfig: {
                selectMode: false,
                columns: [
                  {name: "level", label: "等级", width: 100, type: 'template', sortable: false},
                  {name: "comparison", type: "template", label: "比较符", width: 100, sortable: false},
                  {name: "params", label: "阈值", width: 100, type: 'template', maxlength: 255, sortable: false},
                ],
                sort: {},
              },
              levels: item.levels.filter(level => level.enable).map(level => level.level)
            })
            if(item.enable) {
              this.form.checkedIndicatorItems.push(item.item)
            }
          })
          this.indicatorItemsOptions = data.map(item => ({
            label: item.label,
            name: item.item,
            seq: item.seq
          })).sort((a, b) => a.seq - b.seq)
        } else {
          this.$error("加载指标失败", res);
        }
      })
    },
    resourceClassChange() {
      this.form.indicator = ''
      this.form.multiIndicator = false
      this.form.multiIndicatorFilters = []
      this.form.items = []
      this.form.checkedIndicatorItems = []
      this.formItemsObj = {}
      this.columns = []
      this.indicatorFiltersExpression = null
      this.showfilterPanel = false
        this.$nextTick(() => {
          this.showfilterPanel = true
        })
      this.fetchIndicators()
    },
    fetchIndicators() {
      const config = { pageNum: 1, pageSize: 10000, selectClass: this.form.resourceClass }
      return metricsService.queryMetricsList(config, true).then(res => {
        if (res.status == 200) {
          this.indicatorOptions.splice(0, this.indicatorOptions.length);
          for (let ind of res.data.rows) {
            this.indicatorOptions.push({value: ind.name, label: ind.label, indicator: ind});
          }
        } else {
          this.$error("加载指标失败", res);
        }
      }).catch(err => {
        this.$error("加载指标失败", err);
      })
    },
    indicatorItemsChange(val) {
      this.form.items.forEach(item => {
        if(val.includes(item.item)) {
          item.enable = true
        } else {
          item.enable = false
        }
      })
    },
    levelsChange(val, item) {
      item.levels.forEach(level => {
        if(val.includes(level.level)) {
          level.enable = true
        } else {
          level.enable = false
        }
      })
    },
    orderChange(val, item) {
      const page = item.levels
      if(page && page.length > 0) {
        page.forEach(p => {
          p.comparison = (val? 'LT': 'GT')
        })
      }
    },
    toTop(item, index) {
      if (index == this.form.items.findIndex(im => im.enable)) {
        return
      }
      this.form.items.splice(index, 1)
      this.form.items.splice(0, 0, item)
    },
    moveUp(item, index) {
      if (index == this.form.items.findIndex(im => im.enable)) {
        return
      }
      let idx = index - 1
      while(idx >= 0) {
        if(this.form.items[idx].enable) {
          break
        }
        idx--
      }
      if(idx < 0) {
        this.form.items.splice(index, 1)
        this.form.items.splice(0, 0, item)
      } else {
        this.form.items.splice(index, 1)
        this.form.items.splice(idx, 0, item)
      }
    },
    moveDown(item, index) {
      if (index == this.form.items.findLastIndex(im => im.enable)) {
        return
      }
      let idx = index + 1
      while(idx <=  this.form.items.length - 1) {
        if(this.form.items[idx].enable) {
          break
        }
        idx++
      }
      if(idx > this.form.items.length - 1) {
        this.form.items.splice(index, 1)
        this.form.items.splice(this.form.items.length - 1, 0, item)
      } else {
        this.form.items.splice(index, 1)
        this.form.items.splice(idx, 0, item)
      }
    },
    toBottom(item, index) {
      if (index == this.form.items.findLastIndex(im => im.enable)) {
        return
      }
      this.form.items.splice(index, 1)
      this.form.items.splice(this.form.items.length, 0, item)
    },
    findLevelOption(level) {
      return this.levelOptions.find(l => l.value === level)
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
              name: "analysisItem"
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
            name: "analysisItem"
          },
          close: true,
        });
      }
    },
    save() {
      this.$refs.form.validate(valid => {
        if(valid) {
          if(this.form.type === 'INDICATOR') {
            for(let i = 0; i < this.form.items.length; i++) {
              const analysisItemConfig = this.form.items[i]
              if(!analysisItemConfig.enable) {
                continue
              }
              if(!this.formItemsObj[analysisItemConfig.item].levels || this.formItemsObj[analysisItemConfig.item].levels.length === 0) {
                this.$message({
                  message: '请勾选告警等级[' + analysisItemConfig.label + ']',
                  type: 'warning'
                });
                return
              }
              for(let k = 0; k < analysisItemConfig.levels.length; k++) {
                const currLevel = analysisItemConfig.levels[k]
                if(!currLevel.enable) {
                  continue
                }
                const p = currLevel.params
                if(p == null || p === '') {
                  this.$message({
                    message: '请输入阈值[' + analysisItemConfig.label + ']',
                    type: 'warning'
                  });
                  return
                }
              }
              if(analysisItemConfig.dataType !== 'enum') {
                const desc = analysisItemConfig.desc
                const params = analysisItemConfig.levels.filter(level => level.enable).map(p => p.params)
                if(params.length > 1) {
                  let wrongCheck = false
                  if(desc) {
                    wrongCheck = params.some((val, index) => {
                      let flag = false
                      if(index > 0) {
                        flag = (val <= params[index - 1])
                      } else if(index < params.length - 1) {
                        flag = (val >= params[index + 1])
                      }
                      return flag
                    })
                  } else {
                    wrongCheck = params.some((val, index) => {
                      let flag = true
                      if(index > 0) {
                        flag = (val >= params[index - 1])
                      } else if(index < params.length - 1) {
                        flag = (val <= params[index + 1])
                      }
                      return flag
                    })
                  }
                  if(wrongCheck) {
                    this.$message({
                      message: '阈值和级别的顺序不一致[' + analysisItemConfig.label + ']',
                      type: 'warning'
                    });
                    return
                  }
                }
              }
            }
            if(this.indicatorFiltersExpression) {
              this.form.multiIndicatorFilters = this.indicatorFiltersExpression.filters
            }
          }
          analysisItemService.editAnalysisItem(this.form.id, this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.getDetail().then(res => {
                this.unsave = false
              })
            } else {
              this.$errorTip(res.message)
            }
          })
        }
      })
    },
    validate(callback) {
      this.$refs.form.validate((valid) => {
        callback(valid)
      })
    }
  },
};
