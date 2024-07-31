import service from "@/api/kb/kbSetting/kbType/kbTypeService";
import { levelOrderTraversal, markNodeLevel } from "@/utils/tree";
import { getArray, getObject } from "@/utils/index.js";

const defaultForm = {
  id: "",
  parentId: 0,
  label: "",
  flag: "1",
  description: "",
};

export default {
  name: "kbType",
  components: {},
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  computed: {
    showContent() {
      const editForm = getObject(this.editForm);
      const showContent = editForm.id != null && editForm.id !== "";

      return showContent;
    },
  },
  data() {
    return {
      // 关键字
      filterText: "",
      // 左侧树
      treeData: [],
      // 默认属性
      defaultProps: {
        children: "children",
        label: "label",
      },
      // 缓存点击编辑之前的数据，用于对比是否更改
      formBeforeEdit: { ...defaultForm },
      // 右侧编辑form
      editForm: { ...defaultForm },
      // 新增form
      addForm: { ...defaultForm },
      // 未命名时自增数字
      seq: 1,
      // 新增弹窗显隐
      dialogAddVisible: false,
      // form 规则
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      // 新增loading
      addLoading: false,
      // 编辑loading
      editLoading: false,
    };
  },
  created() {
    this.init({ selectedId: this.editForm.id }).then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(["editForm"]);
      });
    });
  },
  methods: {
    // 初始化
    init({ selectedId } = {}) {
      // 查询初始数据
      return this.getCategoryTree().then(() => {
        // 查询节点信息，并选中
        return this.getCategoryInfoAndSelect({ selectedId });
      });
    },
    /**
     * operation area start
     */
    // 保存
    async save() {
      const { action } = await this.$commonHiteConfirm({
        text: "确认保存吗?",
      });
      if (action === "cancel") return;

      if (!this.unsave) return;
      if (this.editLoading) return;

      this.$refs.editForm.validate((valid) => {
        // 验证通过
        if (valid) {
          this.editLoading = true;
          // 发起请求
          this.saveCategory(this.editForm)
            .then(() => {
              this.editLoading = false;
              this.unsave = false;
              // 刷新左侧树
              return this.init({ selectedId: this.editForm.id });
            })
            .catch(() => {
              this.editLoading = false;
            });
        } else {
          return false;
        }
      });
    },
    // 新增根节点
    addRootNode() {
      // 检查是否需要保存
      this.checkIfChange()
        .then(() => {
          this.addForm = {
            parentId: 0,
            label: "",
            flag: "1",
            description: "",
          };
          this.dialogAddVisible = true;
        })
        .catch(() => {
          console.log("cancel");
        });
    },
    // 新增子节点
    addChildNode(e, node, data) {
      e.stopPropagation();
      this.checkIfChange()
        .then(() => {
          this.addForm = {
            parentId: data.id,
            label: "",
            flag: "1",
            description: "",
          };
          this.dialogAddVisible = true;
        })
        .catch(() => {
          console.log("cancel");
        });
    },
    // 删除节点
    deleteNode(e, node, data) {
      e.stopPropagation();
      e.preventDefault();

      if (data.children && data.children.length) {
        return this.$error("当前文件夹下存在子级无法删除！");
      }

      this.$hiteConfirm(
        "删除后，会刷新知识树，未保存的页面数据将丢失，确定删除吗?",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          return this.deleteCategory([data.id]);
        })
        .then(() => {
          // 刷新左侧树
          return this.init().then(() => {
            this.unsave = false;
          });
        })
        .catch((err) => {
          if (err === "cancel") {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          } else {
            console.error(err);
          }
        });
    },
    // 新增弹窗取消
    cancelDialogAdd() {
      this.addForm = { ...defaultForm };
      this.dialogAddVisible = false;
    },
    // 新增弹窗保存
    saveDialogAdd() {
      this.$refs.addForm.validate((valid) => {
        // 验证通过
        if (valid) {
          this.addLoading = true;
          // 发起新增请求
          this.addCategory(this.addForm)
            .then((addId) => {
              this.addLoading = false;
              // 新增成功关闭弹窗
              this.cancelDialogAdd();
              // 刷新左侧树
              return this.init({ selectedId: addId }).then(() => {
                this.unsave = false;
              });
            })
            .catch(() => {
              this.addLoading = false;
            });
        } else {
          return false;
        }
      });
    },
    // 在获取节点信息之前做些判断
    beforeGetNodeInfo(data) {
      this.checkIfChange()
        .then(() => {
          this.$refs.editForm.clearValidate();
          this.getCategoryInfo(data.id).then(() => {
            this.unsave = false;
          });
        })
        .catch((err) => {
          // 仍然选中自己
          this.$refs.tree.setCurrentKey(this.editForm.id);
          console.log("cancel", err);
        });
    },
    /**
     * operation area end
     */
    /**
     * request area start
     */
    // 查询树
    getCategoryTree() {
      return service.getTree().then((res) => {
        if (res.status === 200) {
          const data = getArray(res.data);
          this.treeData = markNodeLevel({ root: data });
          return this.treeData;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    // 查询节点
    getCategoryInfo(nodeId) {
      return new Promise((resolve, reject) => {
        service
          .getInfo(nodeId)
          .then((res) => {
            if (res.status === 200) {
              const { id, parentId, label, flag, description } = res.data;
              const data = { id, parentId, label, flag, description };
              // 如果是编辑态，且选中的节点与当前节点是同一个，那么需要保留当前的编辑内容
              const ifQuerySameEditedNode = this.editForm.id === nodeId;

              if (!ifQuerySameEditedNode) {
                this.editForm = { ...data };
              }

              this.formBeforeEdit = { ...data };
              resolve(res);
            } else {
              reject();
              // this.$message.error(res.message);
              this.$errorTip(res.message);
            }
          })
          .catch(reject);
      });
    },
    // 新增节点
    addCategory(data) {
      return new Promise((resolve, reject) => {
        service
          .add(data)
          .then((res) => {
            if (res.status === 200) {
              resolve(res.data);
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message);
              reject();
            }
          })
          .catch(reject);
      });
    },
    // 保存节点
    saveCategory(data) {
      return new Promise((resolve, reject) => {
        service
          .save(data)
          .then((res) => {
            if (res.status === 200) {
              resolve(res.data);
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message);
              reject();
            }
          })
          .catch(reject);
      });
    },
    // 删除节点
    deleteCategory(data) {
      return new Promise((resolve, reject) => {
        service
          .deleteNode(data)
          .then((res) => {
            if (res.status === 200) {
              resolve(res);
            } else {
              reject();
              // this.$message.error(res.message);
              this.$errorTip(res.message);
            }
          })
          .catch(reject);
      });
    },
    /**
     * request area end
     */
    // 获取节点信息，并选中节点
    // selectedId：选中节点的id
    getCategoryInfoAndSelect({ selectedId } = {}) {
      return new Promise((resolve, reject) => {
        // id在树中是否存在
        let ifIdOnTheTree = false;

        levelOrderTraversal({
          root: this.treeData,
          cb: ({ node }) => {
            const { id } = node;
            const ifFinded = id === selectedId;

            ifIdOnTheTree = ifFinded;

            return ifFinded;
          },
        });

        // 如果没有传入selectedId，使用树中的第一个节点
        selectedId = ifIdOnTheTree ? selectedId : this.treeData[0]?.id;

        // 存在节点，获取详情
        if (selectedId == null || selectedId === "") {
          // 节点不存在，清空展示区数据
          this.formBeforeEdit = { ...defaultForm };
          this.editForm = { ...defaultForm };
        } else {
          this.getCategoryInfo(selectedId).then(resolve);
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(selectedId);
          });
        }
      });
    },
    // 检查是否未保存
    checkIfChange() {
      return new Promise((resolve, reject) => {
        // 判断是否有修改
        if (
          JSON.stringify(this.formBeforeEdit) === JSON.stringify(this.editForm)
        ) {
          resolve();
        } else {
          this.$hiteConfirm("有数据未保存，要继续吗?", "提示", {
            confirmButtonText: "继续",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(resolve)
            .catch(() => {
              this.$message({
                type: "info",
                message: "已取消操作",
              });
              reject();
            });
        }
      });
    },
    // 树节点的内容区的渲染
    renderContent(h, { node, data, store }) {
      return (
        <div class="custom-tree-node">
          <hite-tooltip content={data.label}>
            <div class="label-icon">
              <span class="node-icon" style="margin-right: 5px;">
                <svg-icon
                  icon-class="mib-folder"
                  style="width: 14px; height: 14px"
                />
              </span>
              <span>{data.label}</span>
            </div>
          </hite-tooltip>
          {
            <span class="node-btns">
              {this.$hasPermission("knowledge:category:add") && (
                <svg-icon
                  icon-class="add"
                  title="新建"
                  style="width: 28px;height: 32px;padding: 4px 2px;"
                  class-name="add"
                  on-click={(e) => this.addChildNode(e, node, data)}
                />
              )}
              {data.flag === "1" &&
                this.$hasPermission("knowledge:category:del") && (
                  <svg-icon
                    icon-class="delete"
                    style="width: 28px;height: 32px;padding: 8px 6px;"
                    class-name="delete"
                    on-click={(e) => this.deleteNode(e, node, data)}
                  />
                )}
            </span>
          }
        </div>
      );
    },
    refresh() {
      this.init({ selectedId: this.editForm.id });
    },
  },
};
