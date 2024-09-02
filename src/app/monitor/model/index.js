import imgSetting from "@/app/components/imgSetting";
import service from "@/api/monitor/modelService.js";
import { getObject, getArray } from "@/utils/index";
import { getDefaultBrandForm, getDefaultModelForm } from "./utils/index";

const mockRequest = ({ cb, timeout = 500 } = {}) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      typeof cb === "function" && cb();
      resolve();
    }, timeout);
  });
};

export default {
  name: "ModelManager",
  components: { imgSetting },
  data() {
    return {
      // 默认属性
      defaultProps: {
        children: "children",
        label: "label",
      },
      treeData: [], // 左侧树
      filterText: "", // 关键字
      selectedData: null, // 当前选中的树节点
      // brand dialog start
      brandDialogTitle: "",
      brandForm: getDefaultBrandForm(),
      brandRules: {
        brandLabel: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      brandDialogVisible: false,
      brandDialogLoading: false,
      // brand dialog end
      tableConfig: {
        selectMode: "multi",
        // refresh: {
        //   topics: "user_change",
        // },
        columns: [
          {
            name: "name",
            label: "型号",
            width: 400,
            // type: "router",
            // router: { name: "knowledgeDetail", params: ["categoryId", "id"] },
          },
          { name: "oid", label: "OID", width: 150 },
          { name: "series", label: "系列", width: 150 },
          {
            name: "icon",
            label: "设备图标",
            type: "template",
            enum: "system_flag",
            width: 150,
            widthFixed: true,
            search: false,
          },
          {
            name: "backplaneIcon",
            label: "设备背板",
            type: "template",
            width: 150,
            widthFixed: true,
            search: false,
          },
        ],
        operation: {
          actions: [
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              act: this.openModelDialogToEdit,
            },
            {
              name: "del",
              label: "删除",
              icon: "delete",
              act: this.deleteModelItem,
            },
          ],
        },
        sort: {column: 'updatedTime', order: 'desc'},
      },
      page: [],
      // model dialog start
      modelDialogTitle: "",
      modelForm: getDefaultModelForm(),
      modelRules: {
        name: [{ required: true, message: "不能为空", trigger: "change" }],
        oid: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      modelDialogVisible: false,
      modelDialogCfmLoading: false,
      modelDialogLoading: false,
      // model dialog end
      seriesOptions: [],
    };
  },
  computed: {
    ifHasSelectedItem() {
      const selectedData = getObject(this.selectedData);
      return selectedData.name != null && selectedData.name !== "";
    },
    showContent() {
      return this.ifHasSelectedItem;
    },
    resourceLabel() {
      const selectedData = getObject(this.selectedData);
      return selectedData.label;
    },
    manufacturer() {
      const selectedData = getObject(this.selectedData);
      return selectedData.manufacturer;
    },
    ifAddMode() {
      return this.modelForm.id == null;
    },
    ifEditMode() {
      return this.modelForm.id != null;
    },
    metaCategory() {
      return 'meta.' + (this.selectedData && this.selectedData.name) + '.' + (this.modelForm && this.modelForm.name)
    },
    boardCategory() {
      return 'board.' + (this.selectedData && this.selectedData.name) + '.' + (this.modelForm && this.modelForm.name)
    }
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  mounted() {
    this.init();
  },
  methods: {
    async init() {
      await this.getTreeData();

      if (this.treeData[0]) {
        this.handleNodeClick(this.treeData[0]);
        if (this.selectedData) {
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.selectedData.name);
          });
        }
      }
    },
    getTreeData() {
      return service.queryMetaClasses().then((res) => {
        if (res.status == 200) {
          this.treeData = getArray(res.data);
        }
      });
    },
    handleNodeClick(data) {
      if (!data) return;

      const ifReloadSameTreeNode =
        data && this.selectedData && data.name === this.selectedData.name;

        // 记录新节点
      this.selectedData = data;

      if (!ifReloadSameTreeNode) {
        this.$refs.table.search.mode = "keywords";
        this.tableConfig.pageNum = 1;
      }

      this.$refs.table.reloadData();
    },
    async refreshTree({ selectedName }) {
      await this.getTreeData();

      const target = this.treeData.find((data) => data.name === selectedName);
      const selectedData = target ? target : this.treeData[0];

      this.handleNodeClick(selectedData);

      if (selectedData) {
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(selectedData.name);
        });
      }
    },
    // 树节点的内容区的渲染
    renderContent(h, { node, data, store }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon">
            {data.label}({data.name})
          </div>
        </div>
      );
    },
    getSeriesOptions() {
      return service
        .querySeries()
        .then((res) => {
          if (res.status === 200) {
            this.seriesOptions = res.data.map((item) => {
              return {
                label: item,
                value: item,
              };
            });
          }
        })
        .catch((err) => {
          console.error(err);
        });
    },
    openBrandDialogToAdd() {
      this.brandDialogTitle = "新增厂商";
      this.brandForm = getDefaultBrandForm();
      this.brandDialogVisible = true;
    },
    openBrandDialogToEdit() {
      this.brandDialogTitle = "编辑厂商";

      this.brandForm = {
        brandLabel: this.selectedData.label,
        ...this.selectedData,
      };
      this.brandDialogVisible = true;
    },
    closeBrandDialog() {
      this.brandForm = getDefaultBrandForm();
      this.brandDialogVisible = false;
    },
    saveBrandDialog() {
      this.$refs.brandForm.validate((valid) => {
        // 验证通过
        if (valid) {
          const ifAdd = this.brandForm.name == null;
          const requestMethod = ifAdd ? mockRequest : mockRequest;
          console.log(this.brandForm);

          this.brandDialogLoading = true;
          // 发起新增请求
          requestMethod(this.brandForm)
            .then(() => {
              const selectedName = this.brandForm.name;
              this.brandDialogLoading = false;
              // 新增成功关闭弹窗
              this.closeBrandDialog();
              this.$success(ifAdd ? "新增成功" : "保存成功");
              // 刷新左侧树
              return this.refreshTree({ selectedName });
            })
            .catch(() => {
              this.brandDialogLoading = false;
            });
        } else {
          return false;
        }
      });
    },
    deleteNode(e, node, data) {
      e.stopPropagation();
      e.preventDefault();

      this.$hiteConfirm("确定删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          // return this.deleteCategory([data.id]);
          return mockRequest();
        })
        .then(() => {
          // 刷新左侧树
          return this.refresh();
        })
        .catch((err) => {
          if (err === "cancel") {
            // this.$message({
            //   type: "info",
            //   message: "已取消操作",
            // });
          } else {
            console.error(err);
          }
        });
    },
    getTableData(config) {
      const model = JSON.parse(JSON.stringify(config));

      model.filters = this.__andFilter(
        model.filters,
        {column: "type", comparison: "EQ", params: this.selectedData.name}
      );

      service
        .queryModelPage(model)
        .then((res) => {
          if (res.status == 200) {
            this.page = res.data.rows;
            this.tableConfig.total = res.data.total;
          } else {
            this.$error("读取失败", res);
          }
        })
        .catch((err) => {
          this.$error("读取失败", err);
        });
    },
    async openModelDialogToAdd() {
      if (!this.selectedData) return;

      this.modelDialogTitle = "新增型号";
      this.modelForm = {
        ...getDefaultModelForm(),
        type: this.selectedData.name,
        manufacturer: this.selectedData.manufacturer,
      };
      this.modelDialogVisible = true;
      this.modelDialogLoading = true;
      await this.getSeriesOptions();
      this.modelDialogLoading = false;
    },
    async openModelDialogToEdit(data) {
      this.modelDialogTitle = "编辑型号";
      this.modelForm = {
        ...data,
      };
      this.modelDialogVisible = true;
      this.modelDialogLoading = true;
      await this.getSeriesOptions();
      this.modelDialogLoading = false;
    },
    closeModelDialog() {
      this.modelForm = getDefaultModelForm();
      this.modelDialogVisible = false;
    },
    saveModelDialog() {
      this.$refs.modelForm.validate((valid) => {
        // 验证通过
        if (valid) {
          const requestMethod = this.ifAddMode ? service.addModel : service.editModel;

          this.modelDialogCfmLoading = true;
          // 发起新增请求
          requestMethod(this.modelForm)
            .then((res) => {
              this.modelDialogCfmLoading = false;
              if (res.status == 200) {
                // 新增成功关闭弹窗
                this.closeModelDialog();
                this.$success(this.ifAddMode ? "新增成功" : "保存成功");
              } else {
                this.$errorTip(res.message)
              }
            })
            .catch(() => {
              this.modelDialogCfmLoading = false;
            });
        } else {
          return false;
        }
      });
    },
    batchDeleteModel() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        const deletingIds = selection.map((item) => item.id);
        service
          .deleteModel(deletingIds)
          .then((res) => {
            if (res.status === 200) {
              this.$refs.table.reloadData();
              this.$deleteInfo(res.data);
            } else {
              this.$errorTip("删除失败:" + res.message);
            }
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      });
    },
    deleteModelItem({ id }) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        service
          .deleteModel([id])
          .then((res) => {
            if (res.status === 200) {
              this.$refs.table.reloadData();
              this.$deleteInfo(res.data);
            } else {
              // this.$message({
              //   message: '删除失败:' + res.message,
              //   type: 'error'
              // });
              this.$errorTip("删除失败:" + res.message);
            }
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      });
    },
    refresh() {
      return this.refreshTree({ selectedName: this.selectedData.name });
    },
  },
};
