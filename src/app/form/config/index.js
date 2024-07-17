import formService from "@/api/form/formService";
import overview from "./tab/overview.vue";

export default {
  name: 'resourceForm',
  props: {
    category: {},
    name: ""
  },
  components: {
    overview
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        refresh: {
          topics: "form"
        },
        selectMode: "multi",
        columns: [{ name: "name", label: "表单标识", width: 100 },
        { name: "label", label: "表单名称", width: 100, type: "template" },
        { name: "category", label: "表单分类", type: "enum", enum: "form_category", width: 100 },
        { name: "dataSource.name", column:"dataSource", label: "数据来源", type:"meta", metaTemplate: this.category, width: 100 },
        { name: "description", label: "描述", width: 100 },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [
            { name: "download", label: "导出", icon: "download", act: this.download }, 
            { name: "edit", label: "编辑", icon: "edit", act: this.goEdit }, 
            { name: "del", label: "删除", icon: "delete", act: this.del, 
              validate: (row, index) => { return row.flag == "1"; }
          }]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      localCategory: this.category,
      localName: this.name,
      importConfig:{
        visible: false,
        text: "",
        name: "",
      },
      dialogPreviewVisible: false,
      form: {},
    }
  },
  methods: {
    loadPage(config) {
      config.category = this.localCategory;
      formService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goAdd() {
      this.$toPage({
        name: this.localName + 'Add',
        params: {
          data: this.localCategory
        }
      });
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: this.localName + 'Edit',
        params: {
          name: row.name
        }
      })
    },
    batchDel() {
      let selection = this.$refs.table.getSelection();
      let names = "";
      if (selection != null && selection.length > 0) {
        selection = selection.filter(sel => sel.flag == "1")
        if (selection.length === 0) {
          return
        }
        for (let o of selection) {
          if (names == "") {
            names = o.name;
          } else {
            names = names + "," + o.name;
          }
        }
      } else {
        this.$message.error("请至少选择一条记录");
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        formService.deleteForm(names).then(res => {
          if (res.status === 200) {
            this.$message({
              message: res.message,
              type: 'success'
            });
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: res.message,
            //   type: 'error'
            // });
            this.$errorTip(res.message)
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    del(row) {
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
        formService.deleteForm(row.name).then(res => {
          if (res.status === 200) {
            this.$message({
              message: res.message,
              type: 'success'
            });
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: res.message,
            //   type: 'error'
            // });
            this.$errorTip(res.message)
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    download(row){
      this.$download(this.$getServer().ops, "/api/v1/form/export/" + row.name);
    },
    openImport(){
      this.importConfig.visible = true;
    },
    confirmImport(overwrite){
      formService.importForm(this.importConfig.name, this.importConfig.text, overwrite).then(res => {
          if (res.status == 200) {
              this.$success("导入成功");
              this.closeImport();
          } else {
              // this.$message({
              //     message: "导入失败：" + res.message,
              //     type: "error"
              // });
              this.$errorTip("导入失败：" + res.message);
          }
      }).catch(err => {
          // this.$message.error("导入失败：" + err);
          this.$errorTip("导入失败：" + err);
      });
    },
    closeImport(){
      this.importConfig.name = "";
      this.importConfig.text = "";
      this.importConfig.visible = false;
    },
    importFileChanged(file) {
        var reader = new FileReader();
        reader.onload = (file) => {
            try {
                let text = file.currentTarget.result;
                let form = JSON.parse(text);
                if(form.category != this.localCategory){
                  this.$message.error( "文件解析失败: 不支持此分类的表单导入");
                  this.$refs.upload.clearFiles();
                }else{
                  this.importConfig.name = form.name;
                  this.importConfig.text = text;
                }
            } catch (error) {
                this.$message.error( "文件解析失败" + error);
                this.$refs.upload.clearFiles();
            }

        };
        reader.readAsText(file.raw, 'UTF-8');
    },
    closePreview() {
      this.dialogPreviewVisible = false
      this.form = {}
    },
    openPreview(item) {
      formService.get(item.name).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          this.dialogPreviewVisible = true
        } else {
          this.$error("读取失败", res.message);
        }
      })
    }
  },
};