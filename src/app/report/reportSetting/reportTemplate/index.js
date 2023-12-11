import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import VueGridLayout from 'vue-grid-layout';
import BarChart from './chartItems/barChart.vue'
import LineChart from './chartItems/lineChart.vue'
import PieChart from './chartItems/pieChart.vue'

export default {
  name: 'reportTemplate',
  components: {
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    BarChart,
    LineChart,
    PieChart,
  },
  computed: {
  },
  data(){
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "report_template_change"
        },
        columns:[
          { name: "name", label: "模板名称", width:120}, 
          { name: "version", label: "模板版本", width:80}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        operation:{
          width: 150,
          actions: [
            {name: "preview", label: "预览", icon: "preview", permission: "report:template:preview", act: this.reportTemplatePreview},
            {name: "edit", label: "编辑", icon: "edit", permission: "report:template:edit", act: this.reportTemplateEdit},
            {name: "del", label: "删除", icon: "delete", permission: "report:template:del", act: this.delReportTemplate, validate:(row, index)=>{
              return row.flag == "1";
            }}
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      dialogPreviewVisible: false,
      colNum: 30,
      rowHeight: 30,
      colWidth: 0,
      scaleRatio: 1,
      layout: [],
      maxEx: 0,
      maxEy: 0,
      minEy: 0,
      elements: [],
      testTableConfig: {
        selectMode: 'null',
        columns:[
        ],
      },
      dialogImportVisible: false,
      importForm: {
        fileName: "",
      },
      importRules: {
        fileName: [
          { required: true, message: '请上传附件', trigger: 'change' }
        ],
      },
    }

  },
  created() {
  },
  mounted() {
    window.addEventListener('resize', () => {
      if(document.querySelector('.echarts-container')) {
        const containerWidth = document.querySelector('.echarts-container').offsetWidth
        this.scaleRatio = containerWidth / this.maxEx // 栅格容器宽度以图表最右侧的坐标为基准，等比缩放
        const containerHeight = this.maxEy * this.scaleRatio // 横向缩放，纵向也要跟着缩放
        document.querySelector('.echarts-container').style.height = containerHeight + 'px'
        this.colWidth = containerWidth / this.colNum
        this.rowHeight = Math.floor(this.minEy * this.scaleRatio / 10)
      }
    })
  },
  methods: {
    getReportTemplateList(config) {
      reportTemplateService.queryReportTemplateList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    reportTemplatePreview({id}) {
      this.layout = []
      reportTemplateService.previewReportTemplate(id).then(res => {
        if(res.status == 200) {
          this.dialogPreviewVisible = true
          this.$nextTick(() => {
            let minEx = 0
            let retJson = JSON.parse(res.data)
            this.elements = retJson.elements
            this.elements.forEach((item, index) => {
              if(index === 0) {
                this.minEy = item.y + item.height
                minEx = item.x + item.width
              }
              if(this.maxEy < (item.y + item.height)) {
                this.maxEy = item.y + item.height
              }
              if(this.minEy > (item.y + item.height)) {
                this.minEy = item.y + item.height
              }
              if(this.maxEx < (item.x + item.width)) {
                this.maxEx = item.x + item.width
              }
              if(minEx > (item.x + item.width)) {
                minEx = item.x + item.width
              }
              if(item.type == 'table') {
                const propLabel = []
                const reg=/\$F{(\w+)}/
                item.columnList.forEach(col => {
                  const rets=reg.exec(col.expression)
                  const prop = rets[1]
                  propLabel.push({
                    name: prop,
                    label: col.text
                  })
                })
                this.testTableConfig.columns = propLabel
                item.tableConfig = this.testTableConfig
              }
            })
            const originalColWidth = this.maxEx / this.colNum
            const originalRowHeight = Math.floor(this.minEy / 10)
            this.elements.forEach((item, index) => {
              let x = Math.floor(item.x / originalColWidth)
              let y = Math.floor(item.y / originalRowHeight)
              let w = Math.floor(item.width / originalColWidth) <=0 ? 1: Math.floor(item.width / originalColWidth)
              let h = Math.floor(item.height / originalRowHeight) <=0 ? 1: Math.floor(item.height / originalRowHeight)
              this.layout.push({
                x,
                y,
                w,
                h,
                i: index
              })
            })
            const containerWidth = document.querySelector('.echarts-container').offsetWidth
            this.scaleRatio = containerWidth / this.maxEx // 栅格容器宽度以图表最右侧的坐标为基准，等比缩放
            const containerHeight = this.maxEy * this.scaleRatio // 横向缩放，纵向也要跟着缩放
            document.querySelector('.echarts-container').style.height = containerHeight + 'px'
            this.colWidth = containerWidth / this.colNum
            this.rowHeight = Math.floor(this.minEy * this.scaleRatio / 10)
          })
        } else {
          this.$message.error(res.message);
        }
      })
    },
    reportTemplateEdit({id}) {
      this.$toPage({
        name: 'reportTemplateEdit',
        params: {
          id
        }
      })
    },
    reportTemplateDetail(id) {
      this.$toPage({
        name: 'reportTemplateDetail',
        params: {
          id
        }
      })
    },
    batchDelReportTemplate() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {    
        this.multipleSelection = selection.map(item => item.id);
        reportTemplateService.delReportTemplate(this.multipleSelection).then(res => {
          if(res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
    delReportTemplate(row) {
      if (row.flag == '0') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        reportTemplateService.delReportTemplate([row.id]).then(res => {
          if(res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
    openImport() {
      this.importForm.fileName = ""
      this.dialogImportVisible = true;
    },
    uploadFile() {
      this.$refs.fileInput.click();
    },
    fileChange(e) {
      const file = e.target.files[0]
      if(file) {
        if(!(this.__ends(file.name,".zip") || this.__ends(file.name,".7z") || this.__ends(file.name,".rar"))){
          this.$message({
            message: "文件格式不正确，请重新上传！",
            type: "warning",
          });
          return;
        }
        const mb = file.size / (1024 * 1024)
        if(mb > 5) {
          this.$message({
            message: '文件不能超过5M，请重新上传！',
            type: 'warning'
          });
          return
        }
        const pos = this.$refs.fileInput.value.lastIndexOf("\\")
        this.importForm.fileName = this.$refs.fileInput.value.substring(pos + 1)
      }
    },
    removeFile() {
      this.importForm.fileName = ""
    },
    confirmImport() {
      this.$refs.importForm.validate(async (valid) => {
        if (valid) {
          const formData = new FormData()
          formData.append('file', this.$refs.fileInput.files[0])
          
          reportTemplateService.uploadReportTemplateFile(formData).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '导入成功',
                type: 'success',
              });
              this.$refs.table.reloadData();
              this.dialogImportVisible = false
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
  },
};