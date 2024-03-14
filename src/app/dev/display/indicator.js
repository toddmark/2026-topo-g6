import service from "@/api/display/indicator.js";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import indicatorConfig from "@/app/monitor/topology/childComps/indicatorConfig.vue";

export default {
  props: {
  },
  components: {
    resourceMeta,
    indicatorConfig
  },
  computed: {
  },
  created() {
  },
  data() {
    let types = [{ value: "0", label: 'TIP' }, { value: "1", label: '性能' }];
    let optionColumns = [
      { name: "value", label: "选项值", width: 40, type: 'input', sortable: false },
      { name: "color", label: "颜色", width: 40, type: 'template', sortable: false },];
    return {
      types: types,
      configTypes: [{ value: "range", label: '范围' }, { value: "options", label: '选项' }],
      type: "0",
      tableConfig: {
        columns: [{ name: "name", label: "标识", width: 100, type: "template" },
        { name: "label", label: "名称", width: 100, type: "template" },
        { name: "metaClass", label: "资源类型", width: 150, type: "meta", widthFixed: true },
        { name: "type", label: "类型", width: 80, type: "enum", options: types, widthFixed: true },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{ name: "edit", label: "编辑", icon: "edit", act: this.openEdit },
          { name: "delete", label: "删除", icon: "delete", act: this.del }]
        },
        sort: { column: 'updatedTime', order: 'desc' }
      },
      addOptionConfig: {
        selectMode: false, columns: optionColumns,
        operation: { actions: [{ name: "delete", label: "删除", icon: "delete", act: (row, index) => { this.deleteOption(index, 'add') } }] }
      },
      editOptionConfig: {
        selectMode: false, columns: optionColumns,
        operation: { actions: [{ name: "delete", label: "删除", icon: "delete", act: (row, index) => { this.deleteOption(index, 'edit') } }] }
      },
      page: [],
      add: {
        visible: false,
        rules: {
          name: [
            { required: true, message: '不能为空', trigger: 'change' }
          ],
          metaClass: [
            { required: true, message: '不能为空', trigger: 'change' }
          ],
        },
        data: { type: "0", config: { type: "range", options: [], rangeMin: 0, rangeMax: 100 } }
      },
      edit: {
        visible: false,
        rules: {
        },
        data: {}
      },
      view: {
        visible: false,
        data: {}
      },
      test: {}
    }
  },
  methods: {
    typeClick(v) {
      this.type = v;
    },
    loadPage(config) {
      config.type = this.type;
      service.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      })
    },
    openAdd() {
      this.add.visible = true;
      this.add.data.type = this.type;
    },
    confirmAdd() {
      this.$refs.add.validate(async (valid) => {
        if (valid) {
          if (this.add.data.label == "" || this.add.data.label == null) {
            this.add.data.label = this.add.data.name;
          }
          service.create(this.add.data).then(res => {
            if (res.status == 200) {
              this.$refs.table.reloadData();
              this.$success("保存成功");
              this.closeAdd();
            } else {
              this.$error("保存失败", res.message);
            }
          }).catch(err => {
            console.log(err);
            this.$error("保存失败", err);
          });
        } else {
          return false;
        }
      });
    },
    closeAdd() {
      this.add.visible = false;
      this.add.data = { type: "0", config: { type: "range", options: [], rangeMin: 0, rangeMax: 100 } }
    },
    openEdit(row) {
      service.get(row.id).then(res => {
        if (res.status == 200) {
          this.edit.data = res.data;
          this.edit.visible = true;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    confirmEdit() {
      this.$refs.edit.validate(async (valid) => {
        if (valid) {
          if (this.edit.data.label == "" || this.edit.data.label == null) {
            this.edit.data.label = this.edit.data.name;
          }
          service.update(this.edit.data).then(res => {
            if (res.status == 200) {
              this.$refs.table.reloadData();
              this.$success("保存成功");
              this.closeEdit();
            } else {
              this.$error("保存失败", res.message);
            }
          }).catch(err => {
            console.log(err);
            this.$error("保存失败", err);
          });
        } else {
          return false;
        }
      });
    },
    closeEdit() {
      this.edit.visible = false;
      this.edit.data = {};
    },
    openView(id) {
      service.get(id).then(res => {
        if (res.status == 200) {
          this.view.data = res.data;
          this.view.visible = true;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    closeView() {
      this.view.visible = false;
      this.view.data = {};
    },
    del(row) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        service.del(row.id).then(res => {
          if (res.status == 200) {
            this.$success("删除成功");
            this.$refs.table.reloadData();
          } else {
            this.$error("删除失败", res);
          }
        }).catch(err => {
          this.$error("删除失败", err);
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    addOption(action) {
      if (action == "add") {
        this.add.data.config.options.push({ value: "", color: "rgba(186, 38, 38, 1)" });
      } else if (action == "edit") {
        this.edit.data.config.options.push({ value: "", color: "rgba(186, 38, 38, 1)" });
      }
    },
    deleteOption(index, action) {
      if (action == "add") {
        this.add.data.config.options.splice(index, 1);
      } else if (action == "edit") {
        this.edit.data.config.options.splice(index, 1);
      }
    }
  },
  watch: {
    type: {
      handler(v) {
        this.$refs.table.reloadData();
      },
    }
  }
};
