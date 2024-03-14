import devicePanelService from "@/api/dev/devicePanelService.js";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import ResourceModel from "@/app/components/resource-model/index.vue";

export default {
  name: 'devicePanel',
  components: {
    resourcePicker,
    ResourceModel
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        refresh: {
          topics: "panel_change"
        },
        selectMode: "multi",
        columns: [
          { name: "name", label: "面板标识", width: 100 },
          { name: "label", label: "面板名称", width: 100, type: "router", router: { name: "devicePanelDetail", params: "id" } },
          { name: "panelType", label: "面板类型", type: "enum", options: [{label: '网络设备', value: 1}, {label: '服务器', value: 2}], width: 100 },
          { name: "manufacturer", label: "厂商", type: "enum", enum: "network_manufacturer", width: 100 },
          { name: "model", label: "型号", width: 100 },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "remark", label: "备注", width: 130 }
        ],
        operation: {
          actions: [
            { name: "edit", label: "编辑", icon: "edit", isPermission: 'false', act: this.goEdit }, 
            { name: "copy", label: "复制", icon: "&#xe67e;", isPermission: 'false', act: this.popCopy },
            { name: "del", label: "删除", icon: "delete", isPermission: 'false', act: this.del, 
              validate: (row, index) => { return row.flag == "1"; }
            }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' }
      },
      page: [],
      tempForm: {
        id: null,
        name: '',
        label: '',
        manufacturer: '',
        model: '',
        resourceIds: '',
      },
      dialogCopyVisible: false,
      resourceClass: 'network',
      resourceIdArr: [],
      tempCopyRules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      }
    }
  },
  methods: {
    loadPage(config) {
      devicePanelService.page(config).then(res => {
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
        name: 'devicePanelAdd'
      });
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: 'devicePanelEdit',
        params: {
          id: row.id
        }
      })
    },
    popCopy(row) {
      this.tempForm = {
        id: row.id,
        name: '',
        label: '',
        manufacturer: '',
        model: '',
        resourceIds: '',
      }
      this.dialogCopyVisible = true
    },
    confirmCopy() {
      this.$refs.tempForm.validate((valid) => {
        if (valid) {
          if(this.tempForm.manufacturer == '' && this.tempForm.model == '' &&  this.tempForm.resourceIds == '') {
            this.$message({
              message: '厂商型号或者资源至少要选一项',
              type: 'warning'
            });
            return
          }
          if (this.tempForm.label == ''){
            this.tempForm.label = this.tempForm.name
          }
          devicePanelService.copyPanel(this.tempForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: res.message,
                type: 'success'
              });
              this.dialogCopyVisible = false
            } else {
              // this.$message({
              //   message: res.message,
              //   type: 'error'
              // });
              this.$errorTip(res.message)
            }
          })
        } else {
          return false;
        }
      });
    },
    confirmCancel() {
      this.tempForm = {
        id: null,
        name: '',
        label: '',
        manufacturer: '',
        model: '',
        resourceIds: '',
      }
      this.dialogCopyVisible = false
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
      selection = selection.filter(sel => sel.flag == "1")
      if(selection.length === 0) {
        this.$message({
          message: '没有自定义的设备面板，不能进行删除',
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
        devicePanelService.deletePanel(multipleSelection.join(',')).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData()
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
        devicePanelService.deletePanel(row.id).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData()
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
    resourceIdArrChange(arr) {
      this.tempForm.resourceIds = arr.join(',')
      this.resourceIdArr = []
    },
    manufacturerChange() {
      this.tempForm.model = ''
    }
  },
};