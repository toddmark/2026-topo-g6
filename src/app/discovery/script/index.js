import scriptService from "@/api/discovery/scriptService.js";

export default {
  props: {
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
        selectMode: "multi",
        columns: [{ name: "name", label: "标识", width: 200 },
        { name: "label", label: "名称", width: 200},
        { name: "type", label: "执行类型", width: 100, type:"enum", enum:"discovery_script_type", widthFixed: true },
        { name: "metaClass", label: "资源类型", width: 150, type:"meta"},
        { name: "version", label: "版本", width: 100, widthFixed: true },
        { name: "sort", label: "执行顺序", width: 100, widthFixed: true },
        { name: "description", label: "描述", width: 300 },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true}],
        operation: {
          actions: [
            { name: "download", label: "导出", icon: "download", act: this.download }, 
            { name: "edit", label: "编辑", icon: "edit", act: this.goEdit },
            { name: "del", label: "删除", icon: "delete", act: this.del, 
              validate: (row, index) => { return row.flag == "1"; }
            }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: []
    }
  },
  methods: {
    loadPage(config) {
      scriptService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      })
    },
    goAdd() {
      this.$toPage("discoveryScriptAdd");
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: "discoveryScriptEdit",
        params: {
          name: row.name
        }
      })
    },
    batchDel() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      // selection = selection.filter(sel => sel.flag == "1")
      // if(selection.length === 0) {
      //   this.$message({
      //     message: '没有自定义的脚本，不能进行删除',
      //     type: 'warning'
      //   });
      //   return
      // }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const multipleSelection = selection.map(item => item.name);
        scriptService.deleteScript(multipleSelection.join(',')).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData()
          } else {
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
        scriptService.deleteScript(row.name).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData()
          } else {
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
      this.$download(this.$getServer().ops, "/api/v1/discovery/script/export/" + row.name);
    },
  },
};