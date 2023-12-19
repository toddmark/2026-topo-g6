import appAccoutService from "@/api/systemSetting/account/appAccount.js";

export default {
  name: 'sampling',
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
        columns: [{ name: "appId", label: "标识", width: 350, widthFixed: true },
        { name: "label", label: "名称", width: 200, widthFixed: true },
        { name: "ip", label: "IP地址", width: 150, widthFixed: true },
        { name: "type", label: "类型", type: "enum", options: [{ value: "sampling", label: "采集器" }, { value: "trap", label: "Trap接收器" }], width: 120, widthFixed: true },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "lastTime", label: "最近访问时间", type: Date, width: 180, widthFixed: true },
        { name: "lastLogin", label: "最近登录时间", type: Date, width: 180, widthFixed: true },
        { name: "description", label: "描述", width: 250 },],
        operation: {
          actions: [
            { label: "修改", icon: "edit", act: this.openEdit },
            {
              label: "删除", icon: "delete", hide:true, act: this.deleteOne, validate: (row, index) => {
                return row.flag == "1";
              }
            }]
        },
      },
      page: [],
      add: {
        visible: false,
        data: { type: "sampling", ip: "", ipRange: [] },
        rules: {
          label: [
            { required: true, message: '名称不能为空', trigger: 'change' }
          ],
          ipRange: [
            { required: true, message: '管理网段不能为空', trigger: 'change' }
          ],
        }
      },
      edit: {
        visible: false,
        data: { ip: "", id: null },
        rules: {
          ipRange: [
            { required: true, message: '管理网段不能为空', trigger: 'blur' }
          ],
        }
      }
    }

  },
  methods: {
    loadPage(config) {
      // config.type = "sampling";
      appAccoutService.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("查询失败", res);
        }
      })
    },
    addClick() {
      this.add.visible = true;
    },
    confirmAdd() {
      this.$refs.add.validate((valid, params) => {
        if (valid) {
          appAccoutService.create(this.add.data).then(res => {
            if (res.status == 200) {
              this.$refs.table.reloadData();
              this.$success("保存成功");
              this.closeAdd();
            } else {
              this.$error("保存失败", res);
            }
          }).catch(err => {
            this.$error("保存失败", err);
          })
        }
      });
    },
    closeAdd() {
      this.add.visible = false;
      this.add.data = { type: "sampling", ip: "", ipRange: [] };
    },
    openEdit(row) {
      appAccoutService.get(row.id).then(res => {
        if (res.status == 200) {
          this.edit.data = res.data;
          this.edit.visible = true;
        } else {
          this.$error("查询失败", res);
        }
      }).catch(err => {
        this.$error("查询失败", err);
      })
    },
    confirmEdit() {
      appAccoutService.update(this.edit.data).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
          this.$success("更新成功");
          this.closeEdit();
        } else {
          this.$error("更新失败", res);
        }
      }).catch(err => {
        this.$error("更新失败", err);
      })
    },
    closeEdit() {
      this.edit.visible = false;
      this.edit.data = {}
    },
    deleteOne(row) {
      this.$confirm("确认删除吗?", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning"
      }).then(() => {
        appAccoutService.deletes(row.id).then(res => {
          if (res.status == 200) {
            this.$refs.table.reloadData();
            this.$success("删除成功");
          } else {
            this.$error("删除失败", res);
          }
        }).catch(err => {
          this.$error("删除失败", err);
        });
      }).catch(err => {
      });
    },
  },
};