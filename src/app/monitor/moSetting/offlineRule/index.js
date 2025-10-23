import ResourceCountTree from '@/app/components/resource/countTree/index.vue';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import AlarmInput from '@/app/components/alarm/input';
import offlineRuleService from '@/api/monitor/offlineRuleService.js'
import noticeMethodService from "@/api/monitor/noticeMethodService"

export default {
  name: 'offlineRule',
  components: {
    ResourceCountTree,
    resourceMeta,
    AlarmInput
  },
  data() {
    var validateOffAlarmConfig = (rule, value, callback) => {
      this._filterPanelValidator({expressions: value, columnName: '指标项', comparisonName: '比较符', paramsName: '阈值' } )(rule, value, callback)
    };
    return {
      filterText: '',
      root: "",
      mode: 'review',
      form: {
        id: null,
        label: "",
        flag: "1",
        alarmLevel: 5,
        type: 'perf',
        resourceClass: "",
        alarmDelayCount: 0,
        recoverDelayCount: 0,
        description: "",
        messageFormat: "",
        expressions: {},
        noticeMethodId: null
      },
      showOffAlarmConfig: false,
      offlineRuleList: [],
      offlineRuleOptions: [],
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        expressions: [
          { required: true, validator: validateOffAlarmConfig, trigger: 'change'  }
        ],
      },
      copyForm: {
        sourceId: null,
        label: ""
      },
      copyRules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      aliasMap: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
      oriId: null,
      copyVisible: false,
      noRule: true,
      noticeMethodOptions: [],
      delayOptions: [{value:0, label:"0次"},{value:1, label:"1次"},{value:2, label:"2次"},{value:3, label:"3次"}],
    }

  },
  watch: {
    filterText(val) {
      this.$refs.resourceTree.filter(val);
    },
  },
  created() {
    this.queryNoticeMethodOptions()
  },
  methods: {
    getFirstAbstractionNode(data) {
      this.form.resourceClass = data.name
      this.getOfflineRuleList().then(() => {
        if(this.offlineRuleOptions && this.offlineRuleOptions.length > 0) {
          this.noRule = false
          this.getOfflineRuleDetail(this.offlineRuleOptions[0].value).then(res => {
            setTimeout(() => {
              this.$refs.resourceTree && this.$refs.resourceTree.setCurrentKey(this.form.resourceClass)
              this.$watchPropsChange(['form'] )
            }, 0)
          })
        } else {
          this.clearForm(this.form.resourceClass)
          setTimeout(() => {
            this.$watchPropsChange(['form'] )
          }, 0)
        }
      })
    },
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",
      };

      return noticeMethodService.queryConfigList(config).then((res) => {
        if (res.status == 200) {
          this.noticeMethodOptions = res.data.rows.map(
            (item) => {
              return {
                ...item,
                value: item.id,
              };
            }
          );
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getOfflineRuleDetail(id) {
      this.showOffAlarmConfig = false
      return offlineRuleService.getOfflineRule(id).then(res => {
        if (res.status === 200) {
          this.showOffAlarmConfig = true
          this.form = res.data
        } else {
          this.$errorTip("查询离线规则失败:" + res.message);
        }
      })
    },
    moNodeClick(data) {
      if(data.name == this.form.resourceClass) {
        return
      }
      if(data.abstraction == '1') {
        this.$refs.resourceTree.setCurrentKey(this.form.resourceClass)
        return
      }
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$refs.form.clearValidate()
          this.mode = 'review'
          this.showOffAlarmConfig = false;
          this.form.resourceClass = data.name
          this.getOfflineRuleList().then(() => {
            if(this.offlineRuleOptions && this.offlineRuleOptions.length > 0) {
              this.noRule = false
              this.getOfflineRuleDetail(this.offlineRuleOptions[0].value).then(res => {
                setTimeout(() => {
                  this.unsave = false
                  this.$refs.resourceTree.setCurrentKey(this.form.resourceClass)
                }, 0)
              })
            } else {
              this.clearForm(this.form.resourceClass)
              this.$nextTick(() => {
                this.unsave = false
              })
            }
          })
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
          this.$nextTick(() => {
            this.$refs.resourceTree.setCurrentKey(this.form.resourceClass);
          })
        })
      } else {
        this.$refs.form.clearValidate()
        this.mode = 'review'
        this.form.resourceClass = data.name
        this.getOfflineRuleList().then(() => {
          if(this.offlineRuleOptions && this.offlineRuleOptions.length > 0) {
            this.noRule = false
            this.getOfflineRuleDetail(this.offlineRuleOptions[0].value).then(res => {
              setTimeout(() => {
                this.unsave = false
                this.$refs.resourceTree.setCurrentKey(this.form.resourceClass)
              }, 0)
            })
          } else {
            this.clearForm(this.form.resourceClass)
            setTimeout(() => {
              this.unsave = false
            }, 0)
          }
        })
      }
    },
    clearForm(resourceClass) {
      this.noRule = true
      this.showOffAlarmConfig = false
      this.form = {
        id: null,
        label: "",
        flag: "1",
        alarmLevel: 5,
        type: 'perf',
        resourceClass: resourceClass,
        alarmDelayCount: 0,
        recoverDelayCount: 0,
        description: "",
        messageFormat: "",
        expressions: {},
        noticeMethodId: null
      }
      this.$nextTick(() => {
        this.showOffAlarmConfig = true
        this.$refs.resourceTree && this.$refs.resourceTree.setCurrentKey(resourceClass)
      })
    },
    offlineRuleChange(id) {
      return this.getOfflineRuleDetail(id).then(() => {
        this.$nextTick(() => {
          this.unsave = false
          this.$refs.resourceTree.setCurrentKey(this.form.resourceClass)
        })
      })
    },
    getOfflineRuleList() {
      return offlineRuleService.queryOfflineRulePage({
        filters: [],
        pageNum: 1,
        pageSize: 100,
        resourceClass: this.form.resourceClass
      }).then(res => {
        if (res.status == 200) {
          this.offlineRuleList = res.data.rows
          this.offlineRuleOptions = []
          this.offlineRuleList && this.offlineRuleList.length > 0 && this.offlineRuleList.forEach(item => {
            this.offlineRuleOptions.push({
              label: item.label,
              value: item.id,
            })
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    saveOfflineRule() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (this.form.noticeMethodId === "") {
            this.form.noticeMethodId = null;
          }

          if(this.mode === 'add') {
            offlineRuleService.saveOfflineRule(this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                this.form.id = res.data.id
                this.offlineRuleChange(this.form.id).then(() => {
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                })
                this.mode = 'review'
                this.getOfflineRuleList()
              } else {
                // this.$message.error(res.message)
                this.$errorTip(res.message)
              }
            })
          } else {
            offlineRuleService.editOfflineRule(this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                this.offlineRuleChange(this.form.id).then(() => {
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                })
                this.mode = 'review'
                this.getOfflineRuleList()
              } else {
                // this.$message.error(res.message)
                this.$errorTip(res.message)
              }
            })
          }
        } else {
          return false;
        }
      })
    },
    toAdd() {
      this.oriId = null;
      if(this.form.id != null && this.form.id != '') {
        this.oriId = this.form.id
      }
      this.$refs.form.clearValidate()
      this.mode = 'add'
      let noticeMethodId = null;

      if (this.noticeMethodOptions.length > 0) {
        const systemNoticeMethod = this.noticeMethodOptions.find((item) => item.flag === "0");

        if (systemNoticeMethod) {
          noticeMethodId = systemNoticeMethod.id;
        }
      }

      this.form = {
        id: null,
        label: "",
        flag: "1",
        alarmLevel: 5,
        type: 'perf',
        resourceClass: this.form.resourceClass,
        alarmDelayCount: 0,
        recoverDelayCount: 0,
        description: "",
        messageFormat: "${资源名称} ${IP} 离线",
        expressions: {},
        noticeMethodId,
      }
      this.noRule = false
      this.showOffAlarmConfig = false;
      this.$nextTick(() => {
        this.unsave = false
        this.showOffAlarmConfig = true;
      })
    },
    toEdit() {
      if(this.form.id != null && this.form.id != '') {
        this.oriId = this.form.id
      }
      this.mode = 'edit'
      this.$refs.form.clearValidate()
    },
    toCopy() {
      this.copyVisible = true
      this.copyForm.sourceId = this.form.id
      this.copyForm.label = this.form.label + '复制'
    },
    goBack() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$refs.form.clearValidate()
          this.mode = 'review'
          this.oriId != null && this.offlineRuleChange(this.oriId)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$refs.form.clearValidate()
        this.mode = 'review'
        this.oriId != null && this.offlineRuleChange(this.oriId)
      }
    },
    delOfflineRule() {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        offlineRuleService.deleteOfflineRule(this.form.id).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.$refs.form.clearValidate()
            this.mode = 'review'
            this.getOfflineRuleList().then(() => {
              if(this.offlineRuleOptions && this.offlineRuleOptions.length > 0) {
                this.getOfflineRuleDetail(this.offlineRuleOptions[0].value).then(res => {
                  this.$nextTick(() => {
                    this.unsave = false
                    this.$refs.resourceTree.setCurrentKey(this.form.resourceClass)
                  })
                })
              }
            })
            this.$nextTick(() => {
              this.$refs.resourceTree.setCurrentKey(this.form.resourceClass);
            })
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    closeCopyDialog() {
      this.copyVisible = false
    },
    confirmCopy() {
      this.$refs.copyForm.validate((valid) => {
        if (valid) {
          offlineRuleService.copyOfflineRule(this.copyForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '成功',
                type: 'success'
              })
              this.form.id = res.data.id
              this.offlineRuleChange(this.form.id).then(res => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
              this.mode = 'review'
              this.getOfflineRuleList()
              this.copyVisible = false
            } else {
              // this.$message.error(res.message)
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    getResourceTreeData() {
      this.$refs.resourceTree.reload()
    },
  },
};
