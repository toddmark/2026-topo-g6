import faultAnalyzerService from '@/api/monitor/faultAnalyzerService.js';

export default {
  name: 'faultAnalyzer',
  components: {
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "fa_pkg_change"
        },
        columns: [
          { name: "label", label: "名称", width: 100, type: "router", router: { name: "faultAnalyzerDetail", params: "id" } },
          { name: "type", label: "类型", type: "enum", options: [{value:"ALARM", label:"性能告警"}] ,width: 100, widthFixed: true },
          { name: "resourceClass", label: "资源类型", type: "meta", width: 120, widthFixed: true },
          { name: "description", label: "描述", width: 130},
          { name: "state", label: "状态", type: "template", options: [{value:"NEVER", label:"从未执行"}, {value:"RUNNING", label:"当前执行中"}, {value:"DONE", label:"曾经执行过"}], width: 100, widthFixed: true },
          { name: "lastTime", label: "最后执行时间", type: Date, width: 180, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }
        ],
        operation: {
          actions: [
            // { name: "review", label: "分析结果", icon: "&#xe6cf;", act: this.goAnalysisResultDetail, validate: (row, index) => {
            //   return row.state == "DONE";
            // } }, 
            { name: "edit", label: "编辑", icon: "edit", act: this.goEdit, permission: "monitor:faPkg:edit", validate: (row, index) => {
                return row.state !== "RUNNING";
              }
            }, 
            {
              name: "del", label: "删除", icon: "delete", act: this.delFaultAnalyzer, permission: "monitor:faPkg:del", validate: (row, index) => {
                return row.state !== "NEVER" || row.state !== "RUNNING";
              }
            }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      settingLoading: false,
      dialogSettingVisible: false,
      settingForm: {
        enable: false,
        path: '',
        secretKey: ''
      },
      settingRules: {
        path: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        secretKey: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      }
    }
  },
  methods: {
    loadPage(config) {
      faultAnalyzerService.queryFaultAnalyzerPage(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goAdd() {
      this.$toPage({
        name: 'faultAnalyzerAdd'
      });
    },
    batchDelFaultAnalyzer() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请选择至少一条记录删除',
          type: 'warning'
        });
        return
      }
      let ids = "";
      for (let o of selection) {
        if (ids == "") {
          ids = o.id;
        } else {
          ids = ids + "," + o.id;
        }
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        faultAnalyzerService.deleteFaultAnalyzer(ids).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
          } else {
            this.$errorTip(res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: 'faultAnalyzerEdit',
        params: {
          id: row.id
        }
      })
    },
    delFaultAnalyzer(row) {
      if (row.state === 'RUNNING') {
        this.$message({
          message: '分析器正在运行，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        faultAnalyzerService.deleteFaultAnalyzer(row.id).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
          } else {
            this.$errorTip(res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    goAnalysisResultDetail(row) {

    },
    getStateColor(state) {
      let color = '#34982A'
      switch(state) {
        case 'NEVER':
          color = '#30B0C7'
          break;
        case 'RUNNING':
          color = '#F2AE00'
          break;
        case 'DONE':
          color = '#34982A'
          break;
      }
      return color
    },
    openSettingDialog() {
      this.settingLoading = true
      faultAnalyzerService.getFaultAnalyzerConfig().then(res => {
        if (res.status == 200) {
          this.dialogSettingVisible = true
          this.settingLoading = false
          this.settingForm.enable = res.data.enable
          this.settingForm.path = res.data.path
          this.settingForm.secretKey = res.data.secretKey
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    confirmSetting() {
      this.$refs.settingForm.validate(valid => {
        if(valid) {
          this.settingLoading = true
          faultAnalyzerService.saveFaultAnalyzerConfig(this.settingForm).then(res => {
            if (res.status === 200) {
              this.settingLoading = false
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.closeSettingDialog()
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          return false
        }
      })
    },
    closeSettingDialog() {
      this.settingForm.enable = false
      this.settingForm.path = ''
      this.settingForm.secretKey = ''
      this.dialogSettingVisible = false
    },
    testSetting() {
      this.$refs.settingForm.validate(valid => {
        if(valid) {
          this.settingLoading = true
          faultAnalyzerService.testFaultAnalyzerConfig(this.settingForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "测试成功",
                type: 'success'
              });
            } else {
              this.$errorTip(res.message)
            }
          }).finally(() => {
            this.settingLoading = false
          })
        } else {
          this.$message({
            message: '请输入必填项再进行测试',
            type: 'warning'
          });
        }
      })
    }
  },
};