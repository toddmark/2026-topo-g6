import service from '@/api/kb/kbSetting/kbType/kbTypeService';
import { markNodeLevel } from "@/utils/tree";
import { flagOptions } from "./config.js";

const defaultForm = {
  id: '',
  parentId: 0,
  label: '',
  flag: '1',
  description: '',
};

export default {
  name: "kbType",
  components: {
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  computed: {
  },
  data() {
    return {
      // 关键字
      filterText: '',
      // 左侧树
      treeData: [],
      // 默认属性
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      // 缓存点击编辑之前的数据，用于对比是否更改
      formBeforeEdit: null,
      // 右侧编辑form
      editForm: { ...defaultForm },
      // 新增form
      addForm: { ...defaultForm },
      // 未命名时自增数字
      seq: 1,
      // 是否可编辑
      editable: false,
      // 新增弹窗显隐
      dialogAddVisible: false,
      // 是否有权限
      hasPermission: false,
      // form 规则
      rules: {
        label: [
          { required: true, message: '请输入知识分类名称', trigger: 'blur' }
        ]
      },
      // 新增loading
      addLoading: false,
      // 编辑loading
      editLoading: false,
      // "标记"选项
      flagOptions,
    }
  },
  activated() {
    this.init(this.editForm.id);
  },
  methods: {
    // 初始化
    init(selectedId) {
      // 查询初始数据
      this.getCategoryTree()
        .then((treeData) => {
          if (treeData && treeData.length > 0) {
            // 外部是否传入的selectedId
            const ifNullSelectedId = selectedId == null || selectedId === "";

            // 没传入
            if (ifNullSelectedId) {
              // 默认展示第一个节点的信息
              selectedId = this.treeData[0].id;
            }

            // 存储当前编辑的信息
            const editForm = this.editForm;

            // 查询节点信息，并选中
            this.getCategoryInfoAndSelect(selectedId)
              .then(() => {
                // 如果当前传入了selectedId，那么将编辑信息回显
                if (!ifNullSelectedId) {
                  this.editForm = { ...editForm }
                }
              });
          }
        });

      // 设置权限
      this.setPermission();
    },
    // 判断权限
    setPermission() {
      // const permissions = this.$store.getters.permissions;
      // this.hasPermission = permissions.includes('sso:department:save');
      // 暂时不需要判断权限
      this.hasPermission = true;
    },
    /**
     * operation area start
     */
    // 编辑
    edit() {
      this.editable = true;
    },
    // 返回
    exitEditing() {
      this.checkIfChange()
        .then(() => {
          this.editable = false;
          this.editForm = { ...this.formBeforeEdit };
        }).catch(() => {
          console.log("cancel");
        });
    },
    // 保存
    save() {
      if (this.editLoading) return;
      this.$refs.editForm.validate((valid) => {
        // 验证通过
        if (valid) {
          this.editLoading = true;
          // 发起请求
          this.saveCategory(this.editForm)
            .then(() => {
              this.editLoading = false;
              // 成功关闭编辑态
              this.editable = false;
              // 刷新左侧树
              return this.getCategoryTree();
            })
            .then(() => {
              // 重新获取节点的信息
              this.getCategoryInfoAndSelect(this.editForm.id);
            })
            .catch(() => {
              this.editLoading = false;
            });
        } else {
          return false;
        }
      })
    },
    // 新增根节点
    addRootNode() {
      // 检查是否需要保存
      this.checkIfChange()
        .then(() => {
          this.addForm = {
            parentId: 0,
            label: '',
            flag: '1',
            description: '',
          };
          this.dialogAddVisible = true;
        }).catch(() => {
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
            label: '',
            flag: '1',
            description: '',
          };
          this.dialogAddVisible = true;
        }).catch(() => {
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

      this.$confirm('确定删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        return this.deleteCategory([data.id]);
      })
        .then(() => {
          // 刷新左侧树
          return this.getCategoryTree();
        })
        .then(() => {
          // 如果删除的是自己，那么选中列表里的第一个
          if (data.id === this.formBeforeEdit.id) {
            this.getCategoryInfoAndSelect(this.treeData[0]?.id);
          } else {
            // 删除的不是自己，选中自己即可
            this.$refs.tree.setCurrentKey(this.editForm.id);
          }
        })
        .catch((err) => {
          if (err === "cancel") {
            this.$message({
              type: 'info',
              message: '已取消操作'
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
          let addId;

          this.addLoading = true;
          // 发起新增请求
          this.addCategory(this.addForm)
            .then((_addId) => {
              addId = _addId;
              this.addLoading = false;

              // 新增成功关闭弹窗
              this.cancelDialogAdd();
              // 刷新左侧树
              return this.getCategoryTree();
            })
            .then(() => {
              // 展示新增节点的信息
              this.getCategoryInfoAndSelect(addId);
            })
            .catch(() => {
              this.addLoading = false;
            });
        } else {
          return false;
        }
      })
    },
    // 在获取节点信息之前做些判断
    beforeGetNodeInfo(data) {
      this.checkIfChange()
        .then(() => {
          this.$refs.editForm.clearValidate();
          this.getCategoryInfo(data.id);
        }).catch((err) => {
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
      return service.getTree().then(res => {
        if (res.status === 200) {
          this.treeData = markNodeLevel({ root: res.data });
          return this.treeData;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    // 查询节点
    getCategoryInfo(id) {
      return new Promise((resolve, reject) => {
        service.getInfo(id).then(res => {
          if (res.status === 200) {
            this.editForm = res.data;
            this.formBeforeEdit = { ...res.data };
            resolve(res);
          } else {
            reject();
            this.$message.error(res.message);
          }
        }).catch(reject);
      });
    },
    // 新增节点
    addCategory(data) {
      return new Promise((resolve, reject) => {
        service.add(data).then(res => {
          if (res.status === 200) {
            resolve(res.data);
          } else {
            this.$message.error(res.message);
            reject();
          }
        }).catch(reject);
      });
    },
    // 保存节点
    saveCategory(data) {
      return new Promise((resolve, reject) => {
        service.save(data).then(res => {
          if (res.status === 200) {
            resolve(res.data);
          } else {
            this.$message.error(res.message);
            reject();
          }
        }).catch(reject);
      });
    },
    // 删除节点
    deleteCategory(data) {
      return new Promise((resolve, reject) => {
        service.deleteNode(data).then(res => {
          if (res.status === 200) {
            resolve(res);
          } else {
            this.$message.error(res.message);
          }
        }).catch(reject);
      });
    },
    /**
     * request area end
     */
    // 获取节点信息，并选中节点
    getCategoryInfoAndSelect(id) {
      return new Promise((resolve, reject) => {
        const node = this.$refs.tree.getNode(id);

        // 存在节点，获取详情
        if (node) {
          this.getCategoryInfo(id)
            .then(resolve);
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(id);
          })
        } else {
          // 节点不存在，清空展示区数据
          this.formBeforeEdit = null;
          this.editForm = { ...defaultForm };
        }
      });
    },
    // 过滤显示树节点
    filterNode(value, data) {
      if (!value) return true;
      return data[this.defaultProps.label].indexOf(value) !== -1;
    },
    // 检查是否未保存
    checkIfChange() {
      return new Promise((resolve, reject) => {
        // 判断是否有修改
        if (this.formBeforeEdit === null || JSON.stringify(this.formBeforeEdit) === JSON.stringify(this.editForm)) {
          resolve();
        } else {
          this.$confirm('有数据未保存，要继续吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(resolve).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            });
            reject();
          })
        }
      });
    },
    // 树节点的内容区的渲染
    renderContent(h, { node, data, store }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon">
            <span class="node-icon" style="margin-right: 5px;">
              <svg-icon icon-class="mib-folder" style="width: 14px; height: 14px" />
            </span>
            {node.label}
          </div>
          {
            <span class="node-btns">
              <svg-icon icon-class="add" title="新建" style="width: 28px;height: 32px;padding: 4px 2px;" class-name="add" on-click={(e) => this.addChildNode(e, node, data)} />
              <svg-icon icon-class="delete" style="width: 28px;height: 32px;padding: 8px 6px;" class-name="delete" on-click={(e) => this.deleteNode(e, node, data)} />
            </span>
          }
        </div>
      );
    },
  },
};