import boardCardService from "@/api/dev/boardCardService.js";
import modelService from "@/api/monitor/modelService.js";
import ResourceModel from "@/app/components/resource-model/index.vue";
import ResourceTree from '@/app/components/resource/tree';
import metaResource from "@/app/components/meta/resource/index.vue";
import { download, upload } from "./utils/request";

export default {
  name: 'devicePanel',
  components: {
    ResourceModel,
    metaResource,
    ResourceTree
  },
  computed: {
  },
  created() {
    this.getManufacturerOptions()
  },
  data() {
    return {
      tableConfig: {
        refresh: {
          topics: "panel_board_card_change"
        },
        selectMode: "multi",
        columns: [
        ],
        operation: {
          actions: [
            { name: "edit", label: "编辑", icon: "edit", isPermission: 'false', act: this.goEdit },
            { name: "copy", label: "复制", icon: "&#xe67e;", isPermission: 'false', act: this.popCopy },
            { name: "download", label: "下载", icon: "&#xe6fb;", isPermission: 'false', act: this.download },
            { name: "del", label: "删除", icon: "delete", isPermission: 'false', act: this.del,
              validate: (row, index) => { return row.flag == "1"; }
            }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' }
      },
      page: [],
      root: 'switch',
      tempForm: {
        id: null,
        resourceClass: '',
        model: '',
      },
      dialogCopyVisible: false,
      config: {
        selectClass: null,
      },
      tempCopyRules: {
        resourceClass: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        model: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      resourceClassOptions: [],
      nodeName: null,
      loading: false,
    }
  },
  methods: {
    loadPage(config) {
      if (!config) {
        config = {filters: []}
      }
      config = {...this.config, ...config}
      if(!config.resourceClass){
        return;
      }
      boardCardService.page(config).then(res => {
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
        name: 'pcbAdd',
        params: {
          resourceClass: this.config.resourceClass
        }
      });
    },
    goEdit(row, rowIndex) {
      this.$toPage({
        name: 'pcbEdit',
        params: {
          id: row.id
        }
      })
    },
    popCopy(row) {
      this.tempForm = {
        id: row.id,
        resourceClass: row.resourceClass,
        model: '',
      }
      this.dialogCopyVisible = true
    },
    confirmCopy() {
      this.$refs.tempForm.validate((valid) => {
        if (valid) {
          if (this.tempForm.resourceClass == '' || this.tempForm.model == '') {
            this.$message({
              message: '资源类型，型号不能为空',
              type: 'warning'
            });
            return
          }
          if (this.tempForm.label == ''){
            this.tempForm.label = this.tempForm.name
          }
          boardCardService.copyBoardCard(this.tempForm).then(res => {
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
        resourceClass: '',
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
          message: '没有自定义的设备背板，不能进行删除',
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
        boardCardService.deleteBoardCard(multipleSelection.join(',')).then(res => {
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
        boardCardService.deleteBoardCard(row.id).then(res => {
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
    getManufacturerOptions() {
      return modelService.queryMetaClasses().then((res) => {
        if (res.status == 200) {
          this.resourceClassOptions = res.data.map(item => ({
            label: item.label,
            value: item.name
          }))
          this.tableConfig.columns = [
            { name: "model", label: "板卡型号", width: 100, type: "router", router: { name: "pcbDetail", params: "id" } },
            { name: "resourceClass", label: "资源类型", type: "enum", options: this.resourceClassOptions, width: 100 },
            { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
            { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true},
            { name: "remark", label: "描述", width: 130 }
          ]
        }
      });
    },
    getFirstLeaf(data) {
      this.nodeName = data.name
      this.config.resourceClass = data.name
      this.$nextTick(() => {
        this.$refs.resourceTree.setCurrentKey(this.config.resourceClass)
        this.$refs.table.reloadData()
      })
    },
    moNodeClick(data) {
      if(data.name == this.nodeName) {
        return
      }
      this.nodeName = data.name
      this.config.resourceClass = data.name
      this.$refs.table.reloadData();
    },
    async download(row) {
      const { id } = row;

      download({ id })
        .catch((err) => {
          this.$error("下载失败", err);
        });
    },
    async upload(args = {}) {
      const { file } = args;
      // 调用上传接口
      const formData = new FormData();
      formData.append("file", file);

      this.loading = true;

      const { success, message = "导入失败" } = await upload(formData);

      this.loading = false;

      if (success) {
        this.$success("导入成功");
        this.$refs.table.reloadData();
      } else {
        this.$error(message);
      }

      this.$refs.uploadButton.clearFiles();
    },
  },
};
