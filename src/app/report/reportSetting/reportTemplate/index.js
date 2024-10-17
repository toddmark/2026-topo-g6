import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import VueGridLayout from 'vue-grid-layout';

export default {
  name: 'reportTemplate',
  components: {
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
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
          // { name: "version", label: "模板版本", width:80},
          { name: "category", label: "报表类型", type:"enum", enum: "report_category", width:100, widthFixed: true},
          { name: "description", label: "描述", width:150, sortable:false},
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "createdBy", label: "创建人", width: 100, widthFixed: true },
          // { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
          { name: "createdTime", label: "创建时间", type: Date, width:180, widthFixed: true},
        ],
        operation:{
          width: 150,
          actions: [
            {name: "preview", label: "预览", icon: "preview", act: this.reportTemplatePreview},
            {name: "export", label: "导出", icon: "&#xe654;", act: this.downloadReportTemplate},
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
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      previewCode: '',
      importLoading:false
    }

  },
  created() {
  },
  mounted() {
  },
  methods: {
    getReportTemplateList(config) {
      reportTemplateService.queryReportTemplateList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    reportTemplatePreview({id, fileCode}) {
      this.previewCode = fileCode
      this.dialogPreviewVisible = true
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
      this.$hiteConfirm('确认删除吗?', '提示', {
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
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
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
    delReportTemplate(row) {
      if (row.flag == '0') {
        this.$message({
          message: '系统标识数据，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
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
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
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
      this.$refs.fileInput.value = ""
      this.importForm.fileName = ""
    },
    confirmImport() {
      this.$refs.importForm.validate(async (valid) => {
        if (valid) {
          this.importLoading = true;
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
              this.importLoading = false;
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
              this.importLoading = false;
            }
          })
        } else {
          return false;
        }
      });
    },
    downloadReportTemplate({id}) {
      reportTemplateService.downloadReportTemplateFile(id)
    }
  },
};
