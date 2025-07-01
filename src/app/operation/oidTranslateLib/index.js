import mibOidService from '@/api/monitor/mibOidService.js';

export default {
  name: 'oidTranslateLib',
  components: {
  },
  computed: {
  },
  created() {
  },
  data(){
    const valueTypeOptions = [{
      value: 1,
      label: "系统字典"
    }, {
      value: 2,
      label: "自定义字典"
    }, {
      value: 3,
      label: "字符串"
    }, {
      value: 4,
      label: "OID"
    }, {
      value: 5,
      label: "端口"
    }]
    return {
      tableData: [],
      config: {
        selectClass: "",
      },
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "mib_transfer_update"
        },
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#18AFFF"}
          }
        },
        columns:[
          { name: "mibNodeName", label: "名称", width:120, type: "router", router: { name: "oidTranslateLibView", params: "id" } },
          { name: "mibNodeLabel", label: "别名", width:120 },
          { name: "oid", label: "OID", width:120 },
          { name: "enumType", label: "值类型", type:"enum", options: valueTypeOptions, width:80},
          { name: "mibName", label: "来源", type: 'template', width:120 },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}
        ],
        operation:{
          width: 80,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", act: this.oidTranslateLibEdit, permission: "operation:oidTranslate:edit"},
            {
              name: "del",
              label: "删除",
              icon: "delete",
              act: this.delOidTranslateLib,
              permission: "operation:oidTranslate:del",
              validate: (row, index) => {
                return row.flag == "1";
              },
            },
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
    }

  },
  methods: {
    getOidTranslateLibList(config) {
      if(!config) {
        config = {filters: []}
      }
      config = {...this.config, ...config}
      mibOidService.queryOidTransferPage(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    addOidTranslateLib() {
      this.$toPage({
        name: 'oidTranslateLibAdd'
      });
    },
    batchDelOidTranslateLib() {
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
        mibOidService.deleteOidTransfer(this.multipleSelection).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:'+res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      })
    },
    oidTranslateLibEdit({id}) {
      this.$toPage({
        name: 'oidTranslateLibEdit',
        params: {
          id
        }
      })
    },
    delOidTranslateLib({id}) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mibOidService.deleteOidTransfer([id]).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:'+res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      })
    },
  },
};
