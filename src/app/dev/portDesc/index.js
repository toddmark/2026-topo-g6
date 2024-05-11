import portDescService from '@/api/dev/portDescService.js';
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";

export default {
  name: 'portDesc',
  components: {
    resourceMeta,
    resourcePicker,
  },
  computed: {
  },
  data(){
    return {
      root: 'switch',
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_abbreviate_port_change"
        },
        columns:[
          { name: "originalPort", label: "原始端口描述", width:150}, 
          { name: "matchStrategy", label: "匹配策略", width:120, sortable:false}, 
          { name: "showStrategy", label: "显示策略", width:100}, 
          { name: "matchResult", label: "显示样例", width:100}, 
          { name: "order", label: "优先级", width:80}, 
        ],
        operation:{
          width: 150,
          actions: [
            {name: "refresh", label: "刷新", icon: "refresh", act: this.portRefresh},
            {name: "edit", label: "编辑", icon: "edit", act: this.portDescEdit},
            {name: "del", label: "删除", icon: "delete", act: this.delPortDesc}
          ]
        },
        sort: { column: 'order',order: 'desc'},
      },
      page: [],
      multipleSelection: [],
      mode: '',
      portDescVisible: false,
      refreshVisible: false,
      form: {
        id: null,
        originalPort: '',
        matchStrategy: '',
        showStrategy: '',
        order: null,
      },
      refreshForm: {
        matchStrategy: "",
        resourceClasses: "",
        resourceIds: "",
        showStrategy: ""
      },
      rules: {
        originalPort: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        matchStrategy: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        showStrategy: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        order: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      matchResult: ''
    }
  },
  watch: {
    'form.originalPort': {
      handler() {
        this.matchResult = ''
      }
    },
    'form.matchStrategy': {
      handler() {
        this.matchResult = ''
      }
    },
    'form.showStrategy': {
      handler() {
        this.matchResult = ''
      }
    },
  },
  created() {
  },
  methods: {
    queryPortDescList(config) {
      portDescService.page(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    addPortDesc() {
      this.mode = 'add'
      this.form = {
        id: null,
        originalPort: '',
        matchStrategy: '',
        showStrategy: '',
        order: null,
      }
      this.portDescVisible = true
    },
    portDescEdit(row) {
      this.mode = 'edit'
      this.form = {
        id: row.id,
        originalPort: row.originalPort,
        matchStrategy: row.matchStrategy,
        showStrategy: row.showStrategy,
        order: row.order,
      }
      this.matchResult = row.matchResult
      this.portDescVisible = true
    },
    dialogPortDescCancel() {
      this.portDescVisible = false
      this.form = {
        id: null,
        originalPort: '',
        matchStrategy: '',
        showStrategy: '',
        order: null,
      }
      this.matchResult = ''
    },
    dialogPortDescConfirm() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          const params = JSON.parse(JSON.stringify(this.form))
          if(!this.matchResult) {
            params.matchResult = this.matchResult
          }
          if(params.id != null) {
            portDescService.updatePortDesc(params).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: "保存成功",
                  type: 'success'
                });
                this.portDescVisible = false
                this.dialogPortDescCancel()
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          } else {
            portDescService.createPortDesc(params).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: "保存成功",
                  type: 'success'
                });
                this.portDescVisible = false
                this.dialogPortDescCancel()
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            })
          }
        } else {
          return false;
        }
      });
    },
    getResult() {
      if(!this.form.originalPort) {
        this.$message({
          message: '请输入原始端口描述',
          type: 'warning'
        });
        return
      }
      if(!this.form.matchStrategy) {
        this.$message({
          message: '请输入匹配策略',
          type: 'warning'
        });
        return
      }
      if(!this.form.showStrategy) {
        this.$message({
          message: '请输入显示策略',
          type: 'warning'
        });
        return
      }
      portDescService.getResult(this.form).then(res => {
        if(res.status === 200) {
          this.matchResult = res.data
        } else {
          this.$errorTip('删除失败:'+res.message);
        }
      })
    },
    portRefresh(row) {
      this.refreshForm = {
        matchStrategy: row.matchStrategy,
        resourceClasses: row.resourceClasses,
        resourceIds: row.resourceIds,
        showStrategy: row.showStrategy
      }
      this.refreshVisible = true
    },
    dialogRefreshCancel() {
      this.refreshVisible = false
      this.refreshForm = {
        matchStrategy: "",
        resourceClasses: "",
        resourceIds: "",
        showStrategy: ""
      }
    },
    dialogRefreshConfirm() {
      const params = {
        matchStrategy: this.refreshForm.matchStrategy,
        resourceClasses: this.refreshForm.resourceClasses != null && this.refreshForm.resourceClasses.length > 0? this.refreshForm.resourceClasses.join(','): "",
        resourceIds: this.refreshForm.resourceIds != null && this.refreshForm.resourceIds.length > 0? this.refreshForm.resourceIds.join(','): "",
        showStrategy: this.refreshForm.showStrategy
      }
      portDescService.flushPort(params).then(res => {
        if (res.status === 200) {
          this.$message({
            message: "刷新成功",
            type: 'success'
          });
          this.refreshVisible = false
          this.dialogRefreshCancel()
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    delPortDesc(row) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {    
        portDescService.deletePortDesc(row.id).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:'+res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
    batchDelPortDesc() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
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
        portDescService.deletePortDesc(this.multipleSelection.join(',')).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:' + res.message);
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