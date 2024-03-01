import imgSetting from "@/app/components/imgSetting";
import service from "@/api/monitor/modelService.js";
import { getObject } from "@/utils/index";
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
      // 资源类型
      tabs: [],
      // 默认属性
      defaultProps: {
        children: "children",
        label: "label",
      },
      selectedTabName: null, // 当前选中资源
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
            name: "xinghao",
            label: "型号",
            width: 260,
            // type: "router",
            // router: { name: "knowledgeDetail", params: ["categoryId", "id"] },
          },
          { name: "ouaidi", label: "OID", width: 260 },
          { name: "xilie", label: "系列", width: 260 },
          {
            name: "shebeitubiao",
            label: "设备图标",
            type: "template",
            enum: "system_flag",
            width: 250,
            widthFixed: true,
            search: false,
          },
          {
            name: "shebeibeiban",
            label: "设备背板",
            type: "template",
            width: 250,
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
      },
      page: [],
      // model dialog start
      modelDialogTitle: "",
      modelForm: getDefaultModelForm(),
      modelRules: {
        xinghao: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      modelDialogVisible: false,
      modelDialogCfmLoading: false,
      modelDialogLoading: false,
      // model dialog end
      xilieOptions: [],
    };
  },
  computed: {
    ifHasSelectedId() {
      const selectedData = getObject(this.selectedData);
      return selectedData.id != null && selectedData.id !== "";
    },
    showContent() {
      return this.ifHasSelectedId;
    },
    ziyuanleixingData() {
      const target = this.tabs.find(
        (item) => item.name === this.selectedTabName
      );
      return target;
    },
    ziyuanleixingCN() {
      const data = getObject(this.ziyuanleixingData);
      return data.label;
    },
    changshangCN() {
      const data = getObject(this.selectedData);
      return data.label;
    },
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
      await this.getTabs();
      this.selectedTabName = this.tabs[0]?.name || null;
      await this.getTreeData({ selectedTabName: this.selectedTabName });
      this.handleNodeClick(this.treeData[0]);

      if (this.selectedData) {
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.selectedData.id);
        });
      }
    },
    getTabs() {
      return mockRequest({
        cb: () => {
          this.tabs = [
            {
              label: "网络设备",
              name: "network_manufacturer",
            },
          ];
        },
      });
    },
    getTreeData({ selectedTabName } = {}) {
      selectedTabName = selectedTabName || this.selectedTabName;

      return mockRequest({
        cb: () => {
          this.treeData = this.__getOptions(selectedTabName);
        },
      });
    },
    handleTabClick() {
      return this.getTreeData({ selectedTabName: this.selectedTabName });
    },
    handleNodeClick(data) {
      if (!data) return;

      const ifReloadSameTreeNode =
        data && this.selectedData && data.id === this.selectedData.id;

      if (!ifReloadSameTreeNode) {
        // 记录新节点
        this.selectedData = data;
        this.$refs.table.search.mode = "keywords";
        this.tableConfig.pageNum = 1;
        this.$refs.table.reloadData();
      }
    },
    async refreshTree({ selectedId }) {
      await this.getTreeData({ selectedTabName: this.selectedTabName });

      const target = this.treeData.find((data) => data.id === selectedId);
      const selectedData = target ? target : this.treeData[0];

      this.handleNodeClick(selectedData);

      if (selectedData) {
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(selectedData.id);
        });
      }
    },
    // 树节点的内容区的渲染
    renderContent(h, { node, data, store }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon">
            {data.label}({data.value})
          </div>
          {
            <span class="node-btns">
              <svg-icon
                icon-class="edit"
                title="编辑"
                style="width: 28px;height: 32px;padding: 8px 6px;"
                class-name="add"
                on-click={(e) => this.openBrandDialogToEdit(e, node, data)}
              />
              <svg-icon
                title="删除"
                icon-class="delete"
                style="width: 28px;height: 32px;padding: 8px 6px;"
                class-name="delete"
                on-click={(e) => this.deleteNode(e, node, data)}
              />
            </span>
          }
        </div>
      );
    },
    getxilieOptions() {
      return mockRequest().then(() => {
        this.xilieOptions = [
          {
            label: "系列1",
            value: "1",
          },
          {
            label: "系列2",
            value: "2",
          },
        ];
      })
      .catch(() => {});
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
          const ifAdd = this.brandForm.id == null;
          const requestMethod = ifAdd ? mockRequest : mockRequest;
          console.log(this.brandForm);

          this.brandDialogLoading = true;
          // 发起新增请求
          requestMethod(this.brandForm)
            .then((addId) => {
              const selectedId = ifAdd ? addId : this.brandForm.id;
              this.brandDialogLoading = false;
              // 新增成功关闭弹窗
              this.closeBrandDialog();
              this.$success(ifAdd ? "新增成功" : "保存成功");
              // 刷新左侧树
              return this.refreshTree({ selectedId });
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

      this.$confirm("确定删除吗?", "提示", {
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
          return this.refreshTree({ selectedId: this.selectedData.id });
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
      // const model = JSON.parse(JSON.stringify(config));
      // model.filters = this.__andFilter(
      //   model.filters,
      //   "ip",
      //   "EQ",
      //   this.selectedData.id
      // );

      // // console.log(model);

      // service
      //   .list("network", this.selectedData.value)
      //   .then((res) => {
      //     if (res.status == 200) {
      //       this.page = res.data.map((item) => {
      //         delete item.children;
      //         return item;
      //       });
      //       this.tableConfig.total = res.data.total;
      //     } else {
      //       this.$error("读取失败", res);
      //     }
      //   })
      //   .catch((err) => {
      //     this.$error("读取失败", err);
      //   });

      this.page = [
        {
          id: 123,
          xinghao: "HSM-MSP-40-00200",
          ouaidi: "1.3.6.1.4.1.9.2360",
          xilie: "赫思曼P5",
          shebeitubiao: "9ffb7dc57b454a148252a37aeddd6c0a",
          shebeibeiban: "b6244a4aa26744e0b459f3cc37d31273",
        },
        {
          id: 234,
          xinghao: "HSM-MSP-40-00200",
          ouaidi: "1.3.6.1.4.1.9.2360",
          xilie: "赫思曼P4",
          shebeitubiao: "9ffb7dc57b454a148252a37aeddd6c0a",
          shebeibeiban: "b6244a4aa26744e0b459f3cc37d31273",
        },
      ];
    },
    async openModelDialogToAdd() {
      this.modelDialogTitle = "新增型号";
      this.modelForm = {
        ...getDefaultModelForm(),
      };
      this.modelDialogVisible = true;
      this.modelDialogLoading = true;
      await this.getxilieOptions();
      this.modelDialogLoading = false;
    },
    async openModelDialogToEdit(data) {
      this.modelDialogTitle = "编辑型号";
      this.modelForm = {
        ...data,
      };
      this.modelDialogVisible = true;
      this.modelDialogLoading = true;
      await this.getxilieOptions();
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
          const ifAdd = this.modelForm.id == null;
          const requestMethod = ifAdd ? mockRequest : mockRequest;

          this.modelDialogCfmLoading = true;
          // 发起新增请求
          requestMethod(this.modelForm)
            .then((addId) => {
              const selectedId = ifAdd ? addId : this.modelForm.id;
              this.modelDialogCfmLoading = false;
              // 新增成功关闭弹窗
              this.closeModelDialog();
              this.$success(ifAdd ? "新增成功" : "保存成功");
              this.$refs.table.reloadData();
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
      this.$confirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        const deletingIds = selection.map((item) => item.id);
        service
          .deleteItem(deletingIds)
          .then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.refreshTree({ selectedId: this.selectedData.id });
              this.$refs.table.reloadData();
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
      this.$confirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        service
          .deleteItem([id])
          .then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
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
  },
};
