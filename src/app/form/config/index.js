import formService from "@/api/form/formService";

export default {
  name: 'resourceForm',
  props: {
    category: {},
    name: ""
  },
  components: {
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        refresh: {
          topics: ["form", "form_add"]
        },
        selectMode: "multi",
        columns: [{ name: "name", label: "表单标识", width: 100 },
        { name: "label", label: "表单名称", width: 100, type: "router", router: { name: this.name + "Detail", params: "name" } },
        { name: "category", label: "表单分类", type: "enum", enum: "form_category", width: 100 },
        { name: "dataSource.name", label: "数据来源", type:"meta", width: 100 },
        { name: "description", label: "描述", width: 100 },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 100 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 100 }],
        operation: {
          actions: [
            { name: "download", label: "导出", icon: "download", isPermission: 'false', act: this.download }, 
            { name: "edit", label: "编辑", icon: "account-edit", isPermission: 'false', act: this.goEdit }, 
            { name: "del", label: "删除", icon: "account-del", isPermission: 'false', act: this.del, 
              validate: (row, index) => { return row.flag == "1"; }
          }]
        },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],
      localCategory: this.category,
      localName: this.name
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
          this.$message.error(res.message);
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
      this.$confirm('确认删除吗?', '提示', {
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
            this.$message({
              message: res.message,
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
    del(row) {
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
        formService.deleteForm(row.name).then(res => {
          if (res.status === 200) {
            this.$message({
              message: res.message,
              type: 'success'
            });
            this.$refs.table.reloadData();
          } else {
            this.$message({
              message: res.message,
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
    download(row){
      this.$download(this.$getServer().ops, "/api/v1/form/export/" + row.name);
    },
  },
};