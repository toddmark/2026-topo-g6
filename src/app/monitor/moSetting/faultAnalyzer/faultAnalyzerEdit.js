import faultAnalyzerService from "@/api/monitor/faultAnalyzerService.js";
import analysisItemService from '@/api/monitor/analysisItemService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import analysisItemAdd from '@/app/monitor/moSetting/analysisItem/analysisItemAdd.vue'
import {debounce} from "lodash";

export default {
  name: 'faultAnalyzerEdit',
  components: {
    resourceMeta,
    analysisItemAdd
  },
  data() {
    return {
      root: '',
      form: {
        id: 1,
        type: "ALARM",
        analyzers: [],
        description: "",
        label: "",
        lastTime: null,
        resourceClass: "",
        runningCount: 0,
        state: null,
      },
      rules: {
        label: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        analyzers: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      },
      faultAnalyzerOptions: [
        {value: "ALARM", label: "性能告警"}
      ],

      tableConfig: {
        selectMode: 'multi',
        columns: [
          {name: "label", label: "名称", width: 100, sortable: false},
          {name: "type", label: "类型", width: 100, type: 'enum', options: [{label: '指标', value: 'INDICATOR'}, {label: '数据流', value: 'DATA_FLOW'}], sortable: false},
          {name: "resourceClass", label: "资源类型", width: 100, type: 'meta', sortable: false},
          {name: "alias", label: "别名", width: 100, type: 'input', maxlength: 200, sortable: false},
        ],
        operation: {
          width: 200,
          actions: [
            {
              name: "moveUp",
              label: "上移",
              icon: "dictionary-top",
              immediate: true,
              act: this.moveUp,
              validate: (row, index) => {
                if (index == 0) return false
                else return true
              }
            },
            {
              name: "toTop",
              label: "置顶",
              icon: "dictionary-upload",
              immediate: true,
              act: this.toTop,
              validate: (row, index) => {
                if (index == 0) return false
                else return true
              }
            },
            {
              name: "moveDown",
              label: "下移",
              icon: "dictionary-bottom",
              immediate: true,
              act: this.moveDown,
              validate: (row, index) => {
                if (index == this.tempAnalyzerItems.length - 1) return false
                else return true
              }
            },
            {
              name: "toBottom",
              label: "置底",
              icon: "dictionary-download",
              immediate: true,
              act: this.toBottom,
              validate: (row, index) => {
                if (index == this.tempAnalyzerItems.length - 1) return false
                else return true
              }
            },
            {
              name: "delete", label: "删除", icon: "delete", act: this.delAnalyzerItem
            },
          ]
        },
        sort: {},
      },
      tableLoaded: true,
      addAnalysisItemDialogVisible: false,
      addAnalysisItemForm: {
        id: '',
        label: "",
        resourceClass: "",
        type: "INDICATOR",
        multiIndicatorFilters: [],
        indicator: "",
        multiIndicator: false,
        items: [],
      },
      addAnalysisItemLoading: false,
      analysisItemTableVisible: false,
      analysisItemTableConfig: {
        selectMode: "multi",
        isSelect: (row) => {
          const findIndex = this.tempAnalyzerItems.findIndex(temp => temp.id === row.id);
          return findIndex >= 0;
        },
        selectable: (row) => {
          const findIndex = this.tempAnalyzerItems.findIndex(temp => temp.id === row.id);
          return findIndex < 0;
        },
        columns: [
          {name: "label", label: "名称", type: "router", width: 120, router: {name: "analysisItemDetail", params: "id"}},
          {name: "type", label: "类型", type: "enum", options: [{label: "指标", value: "INDICATOR"}, {label: "数据流", value: "DATA_FLOW"}], width: 120, widthFixed: true},
          {name: "resourceClass", label: "资源类型", type: "meta", width: 120, widthFixed: true},
        ],
        sort: {column: 'updatedTime', order: 'desc'},
      },
      analysisItemTablePage: [],
      tempAnalyzerItems: []
    }
  },
  watch: {
    "form.label": {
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
  created() {
    this.form.id = this.$route.params.id
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form', 'tempAnalyzerItems'])
      })
    })
  },

  methods: {
    getData() {
      return faultAnalyzerService.getFaultAnalyzer(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.tempAnalyzerItems = this.form.analyzers.map(analyzer => ({
            alias: analyzer.alias,
            id: analyzer.id,
            label: analyzer.label,
            type: analyzer.type,
            resourceClass: analyzer.resourceClass,
          }))
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      if (this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "faultAnalyzer",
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
            name: "faultAnalyzer",
          },
          close: true,
        });
      }
    },
    faultAnalyzerAdd() {
      this.$toPage({
        name: 'faultAnalyzerAdd'
      });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.tempAnalyzerItems.length == 0) {
            this.$message({
              message: '请填写选择一个分析项',
              type: 'warning',
            });
            return false;
          }
          this.form.analyzers = []
          this.tempAnalyzerItems.forEach(item => {
            this.form.analyzers.push({
              alias: item.alias,
              id: item.id,
              label: item.label,
              type: item.type,
              resourceClass: item.resourceClass
            })
          })
          faultAnalyzerService.editFaultAnalyzer(this.form.id, this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success'
              });
              this.getData().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              });
            } else
              this.$errorTip(res.message)
          })
        } else {
          return false;
        }
      });
    },
    openAddAnalysisItemDialog() {
      this.addAnalysisItemDialogVisible = true
    },
    confirmAddAnalysisItem() {
      this.$refs.addAnalysisItemForm.validate(valid => {
        if(valid) {
          this.addAnalysisItemLoading = true
          this.$refs.addAnalysisItemForm.save().then(data => {
            this.tempAnalyzerItems.push({
              alias: '',
              id: data.id,
              label: data.label,
              type: data.type,
              resourceClass: data.resourceClass
            })
            this.closeAddAnalysisItemDialog()
          }).finally(() => {
            this.addAnalysisItemLoading = false
          })
        } else {
          return false
        }
      })
    },
    closeAddAnalysisItemDialog() {
      this.addAnalysisItemDialogVisible = false
      this.addAnalysisItemForm = {
        id: '',
        label: "",
        resourceClass: "",
        type: "indicator",
        expressions: {},
        indicator: "",
        indicatorItems: [],
        description: "",
      }
    },
    openAnalysisItemTableDialog() {
      analysisItemService.getAnalysisItemsByMetaClass(this.form.resourceClass).then(res => {
        if (res.status == 200) {
          this.analysisItemTablePage = res.data
          this.analysisItemTableVisible = true
        } else {
          this.$error("加载指标失败", res);
        }
      })
    },
    closeAnalysisItemTableDialog() {
      this.analysisItemTableVisible = false
    },
    chooseAddAnalysisItems() {
      const selection = this.$refs.analysisItemTable.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请选择分析项',
          type: 'warning'
        });
        return
      }

      selection.forEach(item => {
        const findIndex = this.tempAnalyzerItems.findIndex(temp => temp.id === item.id);
        if(findIndex < 0) {
          this.tempAnalyzerItems.push({
            alias: '',
            id: item.id,
            label: item.label,
            type: item.type,
            resourceClass: item.resourceClass
          })
        }
      })
      this.analysisItemTableVisible = false
    },
    delAnalyzerItem(row, index) {
      this.tempAnalyzerItems.splice(index, 1)
      this.refreshTable();
    },
    toTop(row, index) {
      if (index == 0) {
        return
      }
      this.tempAnalyzerItems.splice(index, 1)
      this.tempAnalyzerItems.splice(0, 0, row)
      this.refreshTable();
    },
    moveUp(row, index) {
      if (index == 0) {
        return
      }
      this.tempAnalyzerItems.splice(index, 1)
      this.tempAnalyzerItems.splice(index - 1, 0, row)
      this.refreshTable();
    },
    moveDown(row, index) {
      if (index == this.tempAnalyzerItems.length - 1) {
        return
      }
      this.tempAnalyzerItems.splice(index, 1)
      this.tempAnalyzerItems.splice(index + 1, 0, row)
      this.refreshTable();
    },
    toBottom(row, index) {
      if (index == this.tempAnalyzerItems.length - 1) {
        return
      }
      this.tempAnalyzerItems.splice(index, 1)
      this.tempAnalyzerItems.splice(this.tempAnalyzerItems.length, 0, row)
      this.refreshTable();
    },
    refreshTable() {
      this.tableLoaded = false;
      this.$nextTick(() => {
        this.tableLoaded = true;
      });
    },
    analysisItemBatchDel() {
      let selectionSelected = this.$refs.table.getSelection()
      if(!selectionSelected || selectionSelected.length === 0) {
        this.$message({
          message: '请选择分析项',
          type: 'warning',
        });
        return false;
      }
      const selectedIds = selectionSelected.map(sele => sele.id)
      for(let i = this.tempAnalyzerItems.length -1; i >= 0; i--) {
        const item = this.tempAnalyzerItems[i]
        if(selectedIds.includes(item.id)) {
          this.tempAnalyzerItems.splice(i, 1)
        }
      }
    },
  },
};
