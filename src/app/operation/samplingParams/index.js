

import paramService from "@/api/monitor/paramService.js";

export default {
  components: {
  },
  computed: {
  },
  data() {
    return {
      nodeName: "discoveryNmap",
      treeData: [{
        label: "发现",
        children: [{
          name:"discoveryNmap",
          label: "Nmap"
        }, {
          name:"discoverySnmp",
          label: "snmp"
        }]
      }, {
        label: "监控",
        children: [{
          name:"monitorSnmp",
          label: "snmp"
        }, {
          name:"monitorSsh",
          label: "ssh"
        }]
      }, {
        name:"samplerOther",
        label: "其他"
      }],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      tableConfig: {
        selectMode: "multi",
        refresh: {
          // topics: ""
        },
        columns: [
          { name: "name", label: "参数", width: 100 },
          { name: "label", label: "参数名称", width: 100, search: false, sortable: false },
          { name: "config", label: "缺省值", width: 100, search: false, sortable: false },
          { name: "desc", label: "说明", width: 250, search: false, sortable: false },
        ],
        operation: {
          actions: [
            { name: "edit", label: "编辑", icon: "edit", act: this.editRow },
            { name: "delete", label: "删除", icon: "delete", act: this.deleteRow },
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      add: {
        data: {
          type: '',
          label: '',
          name: '',
          config: '',
          desc: '',
        },
        visible: false
      },
      rules: {
        name: [{ required: true, message: "不能为空", trigger: "blur" }],
        value: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      showTable: true
    };
  },
  created() {
  },
  mounted() {
    this.$refs.tree.setCurrentKey(this.nodeName)
    this.$refs.table.reloadData()
  },
  methods: {
    nodeClick(data){
      if(data.name == this.nodeName) {
        return
      }
      if(data.name == null || data.name === '') {
        this.$refs.tree.setCurrentKey(this.nodeName)
        return
      }
      this.showTable = false
      this.nodeName = data.name
      this.$nextTick(() => {
        this.showTable = true
        this.$nextTick(() => {
          this.$refs.table.reloadData()
        })
      })
    },
    loadPage(config) {
      config.type = this.nodeName
      this.page = []
      paramService.page(config).then(res => {
        if (res.status == 200) {
          const list = res.data.rows;
          if(list && list.length > 0) {
            list.forEach(p => {
              const valueJSON = JSON.parse(p.value)
              p.label = valueJSON.label
              p.config = valueJSON.config
              p.desc = valueJSON.desc
            })
            this.page = list
          }
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    openAdd() {
      this.add.visible = true;
      this.add.data = { 
        type: this.nodeName,
        label: '',
        name: '',
        config: '',
        desc: '', 
      };
    },
    closeAdd() {
      this.add.visible = false;
      this.add.data = {
        type: '',
        label: '',
        name: '',
        config: '',
        desc: '', 
      };
    },
    confirmAdd() {
      this.$refs.add.validate((valid) => {
        if (valid) {
          let requestMethod = paramService.create;
          let type = "新增";

          if (this.add.data.id != null) {
            requestMethod = paramService.edit;
            type = "编辑"
          }
          const params = Object.assign({}, this.add.data, { value: JSON.stringify({
            label: this.add.data.label,
            config: this.add.data.config,
            desc: this.add.data.desc,
          }) })
          requestMethod(params).then(res => {
            if (res.status == 200) {
              this.$success(`${type}成功`);
              this.$refs.table.reloadData();
              this.closeAdd();
            } else {
              this.$error(`${type}失败`, res);
            }
          }).catch(err => {
            this.$error(`${type}失败`, err);
            console.log(err);
          })
        } else {
          return false;
        }
      });
    },
    batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条数据，再批量删除',
          type: 'warning'
        });
        return
      }

      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const multipleSelection = selection.map(item => item.id);

        paramService.deletes(multipleSelection.join(',')).then(res => {
          if (res.status == 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        }).catch(err => {
          this.$errorTip("删除失败:" + err);
          console.log(err);
        })

      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    deleteRow(row, index) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        paramService.deletes(row.id).then(res => {
          if (res.status == 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip("删除失败:" + res.message);
          }
        }).catch(err => {
          this.$errorTip("删除失败:" + err);
          console.log(err);
        })

      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    editRow(row) {
      const { name, label, config, desc, id } = row;
      this.add.visible = true;
      this.add.data = {
        id,
        type: this.nodeName,
        label,
        name,
        config,
        desc, 
      };
    },
  },
};