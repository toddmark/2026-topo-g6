import { debounce } from "lodash";
import roleService from "@/api/systemSetting/role/roleService";
import accountService from "@/api/systemSetting/account/accountService";
import menuService from '@/api/systemSetting/menu/menuService.js';
import permissionService from '@/api/permission/permissionService.js';
import formService from "@/api/form/formService";
import formDataService from "@/api/form/formDataService.js";
import rowPermission from "@/api/data/rowPermission.json";
import { levelOrderTraversal, postOrderTraversal, preorderTraversal, flatTree } from "@/utils/tree";
import { getArray, param } from "@/utils/index";
import { getCategoryTree, getByIdList } from "@/api/topology";
import TopoTable from "./components/topoTable";
import ResourcePicker from "./components/resourcePicker/index.vue";
import { topo, _viewId, _updateId, _deleteId, type2Key, checkedKeysSet,
  defaultIpRangeRoleCheckedKeys,
  onlyReadMenuIpRange,
  RoleType
} from "./utils/constant";
import { checkResourceRoleChange, resourceRule } from "./utils/roleType";
import resourceService from "@/api/cmdb/resourceService";

export default {
  name: 'roleEdit',
  components: { TopoTable, ResourcePicker },
  data() {
    return {
      form: {
        createdBy: "",
        createdTime: "",
        description: "",
        flag: "",
        id: null,
        label: "",
        name: "",
        updatedBy: "",
        updatedTime: "",
        type: "custom",
        ipRange: "",
      },
      tableAccountSelected: [],
      tableDataBackToRole: {
        flag: null,
        accountIdList: null,
        description: null,
        id: null,
        label: null,
        name: null,
        permissionIdList: [],
        dataPermissionList: []
      },

      currentPageSelected: 1,
      totalCountSelected: 0,
      pageSizesSelected: [15, 30, 50, 100],
      pageSizeSelected: 15,

      dialogTableVisible: false,
      rules: {
        name: [{ required: true, message: '不能为空', trigger: 'blur' }],
        ipRange: [{ required: true, message: '不能为空', trigger: 'blur' }]
      },

      multipleSelectionSelected: [],
      tableConfigSelected: {
        selectMode: "multi",
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'status') {
            if (row.status == "1") {
              return { color: "#59E443" }
            } else {
              return { color: "#E46043" }
            }
          }
        },
        columns: [{ name: "name", label: "账户", width: 100, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status" },
        { name: "mobile", label: "手机号", width: 110},
        { name: "userName", label: "人员", width: 100, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间",  type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{
            name: "delete", label: "删除", icon: "delete", act: this.accountDel,
            validate: (row) => {
              return !row.notDelete;
            }
          }],
          width: 60
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },

      multipleSelectionAll: [],
      tableConfigAll: {
        selectMode: "multi",
        isSelect: (row) => {
          const ifSelected = this.selectedAccountMap[row.id];
          return ifSelected;
        },
        selectable: (row) => {
          const ifSelected = this.selectedAccountMap[row.id];
          const selectable = !ifSelected;

          return selectable;
        },
        refresh: {
          topics: "account_change"
        },
        columns: [{ name: "name", label: "账户", width: 100, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status" },
        { name: "mobile", label: "手机号", width: 110 },
        { name: "userName", label: "人员", search: false, width: 100, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      pageAll: [],
      menuTreeData: [],
      resourceTreeData: [],
      topoPermission: {
        tableData: [],
        checkAll: {
          view: true,
          update: true,
          delete: true,
        },
        disableAll: {
          view: false,
          update: true,
          delete: true,
        },
        indeterminate: {
          view: false,
          update: false,
          delete: false,
        },
      },
      treeType: 'menu',
      allMenuPermissions: {},
      allResourcePermissions: {},
      allTopoPermissions: {},
      rolePermissions: {},
      dialogRowPermissonVisible: false,
      dialogResourceVisible: false,
      resourceConfig: {},
      resourcePage: [],
      vmodel: null,
      columns: [],
      dataPermissionObj: {},
      rowPermission: null,
      menuLevel: 1,
      resourceLevel: 1,
      menuRowPermission: null,
      rowPermissionType: 'menu',
      initMenuTree: false,
      copyData: {
        topo: null,
        resource: null,
      },
      accountDetailList: [],
    }
  },
  computed: {
    selectedAccountMap() {
      return this.tableAccountSelected.reduce((selectedAccountMap, selectedAccount) => {
        const { id } = selectedAccount;

        selectedAccountMap[id] = true;

        return selectedAccountMap;
      }, {});
    },
    ifIpRole() {
      return this.form.type === "ipRange";
    },
    ifResourceRole() {
      return this.form.type === "resource";
    },
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.menuRowPermission = rowPermission;
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form', 'tableAccountSelected', 'tableDataBackToRole'] )
      })
    });

  },
  methods: {
    getPermissionByRoleId() {
      return new Promise((resolve, reject) => {
        permissionService.getPermissionByRoleId([this.$route.params.id]).then(res => {
          if (res.status == 200) {
            this.rolePermissions = {}
            this.tableDataBackToRole.permissionIdList = []
            this.tableDataBackToRole.dataPermissionList = []
            res.data && res.data.forEach(item => {
              if(item.type !== 'data') {
                this.tableDataBackToRole.permissionIdList.push(item.id)
              } else {
                const dataObj = {
                  dataExpression: item.dataExpression,
                  id: item.id,
                  label: item.label,
                  name: item.name
                }
                this.tableDataBackToRole.dataPermissionList.push(dataObj)
                this.dataPermissionObj[item.name] = dataObj
              }
            })
            const p1 = new Promise((resolve1, reject1) => {
              permissionService.getPermissionByType({type: 'menu'}).then(res => {
                if (res.status == 200) {
                  this.allMenuPermissions = {}
                  res.data.forEach(item => {
                    this.allMenuPermissions[item.name] = item
                  })
                  this.getMenuTree().then(resolve1, reject1)
                } else {
                  reject1()
                  // this.$message.error(res.message);
                  this.$errorTip(res.message)
                }
              })

            })
            const p2 = new Promise((resolve2, reject2) => {
              permissionService.getPermissionByType({type: 'cmdb'}).then(res => {
                if (res.status == 200) {
                  this.allResourcePermissions = {}
                  res.data.forEach(item => {
                    this.allResourcePermissions[item.name] = item
                  })
                  this.getResourceTree().then(resolve2, reject2)
                } else {
                  reject2()
                  // this.$message.error(res.message);
                  this.$errorTip(res.message)
                }
              })
            })
            const p3 = new Promise((resolve3, reject3) => {
              // topo
              permissionService.getPermissionByType({type: topo}).then(res => {
                if (res.status == 200) {
                  this.allTopoPermissions = {}
                  res.data.forEach(item => {
                    this.allTopoPermissions[item.name] = item
                  })
                  this.getTopoCategoryTree(res.data);
                  resolve3();
                } else {
                  reject3()
                  // this.$message.error(res.message);
                  this.$errorTip(res.message)
                }
              })
            })
            document.querySelectorAll('.tree-type li').forEach(item => {
              item.onclick = e => {
                document.querySelectorAll('.tree-type li').forEach(li => {
                  li.classList.remove('active')
                })
                this.treeType = item.dataset['type']
                item.classList.add('active')
              }
            })
            Promise.allSettled([p1,p2, p3]).then(resolve, reject)
          } else {
            reject()
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      })
    },
    getResourceTree() {
      return new Promise((resolve, reject) => {
        const checkedKeys = [];
        const resourceTreeData = this.__getMetaClass("Resource").children;

        this.addPermissionId(resourceTreeData, 'resource', 1);

        this.resourceTreeData = postOrderTraversal({
          root: resourceTreeData,
          cb({ node, level, parent }) {
            const children = getArray(node.children);
            const ifLeafNode = children.length === 0;

            if (ifLeafNode) {
              checkedKeys.push(node.id);
            }

            node.disabled = true;
          },
        });

        this.$nextTick(() => {
          // 角色类型为资源时，不显示菜单操作列
          if (this.form.type === 'resource') {
            resolve()
            return;
          }
          // this.initCheckMenu(this.resourceTreeData, 'resource')

          this.$refs.resourcetree.setCheckedKeys(checkedKeys);
          resolve()
        })
      })
    },
    getMenuTree() {
      this.initMenuTree = false;
      return new Promise((resolve, reject) => {
        menuService.queryMenu().then(res => {
          if (res.status == 200) {
            const checkedKeys = [];
            let devMenu = null;

            this.addPermissionId(res.data, 'menu', 1)
            const normalRule = ({ node, level, parent }) => {
              const children = getArray(node.children);
              const ifDefaultChecked = checkedKeysSet.has(node.name);
              const isGroup = node.type === "group";

              // 如果是group类型，并且没有子节点，则不显示
              if (isGroup && children.length === 0) {
                parent?.children.splice(parent.children.indexOf(node), 1);
                return false;
              }

              if (ifDefaultChecked) {
                node.disabled = true;
                checkedKeys.push(node.id);

                // 将默认选中的节点放入数据中，保存时生效
                if (!this.tableDataBackToRole.permissionIdList.includes(node.viewId)) {
                  this.tableDataBackToRole.permissionIdList.push(node.viewId);
                }
              } else if (this.tableDataBackToRole.permissionIdList.includes(node.viewId)) {
                checkedKeys.push(node.id);
              }

              if (children.length > 0) {
                node.disabled = children.every((child) => child.disabled);
              }

              if (node.name === "dev") {
                devMenu = node;
              }
            };

            const ipRangeRule = ({ node, level, parent }) => {
              const children = getArray(node.children);

              let ifDefaultChecked = false;
              ifDefaultChecked = defaultIpRangeRoleCheckedKeys.includes(
                node.name
              );
              const isGroup = node.type === "group";

              // 如果是group类型，并且没有子节点，则不显示
              if (isGroup && children.length === 0) {
                parent.children.splice(parent.children.indexOf(node), 1);
                return false;
              }

              if (this.tableDataBackToRole.permissionIdList.includes(node.viewId)) {
                checkedKeys.push(node.id);
              } else if (!ifDefaultChecked) {
                node.disabled = true;
              }

              if (children.length > 0) {
                node.disabled = children.every((child) => child.disabled);
              }

              if (node.name === "dev") {
                devMenu = node;
              }
            };

            this.menuTreeData = postOrderTraversal({
              root: res.data,
              cb: ({ node, level, parent }) => {
                switch(this.form.type) {
                  case "custom":
                    normalRule({ node, level, parent });
                    break;
                  case "ipRange":
                    ipRangeRule({ node, level, parent, defaultKeys: defaultIpRangeRoleCheckedKeys });
                    break;
                  case "resource":
                    devMenu = resourceRule({ node, level, parent,
                      devMenu,
                      defaultKeys: RoleType.Resource.defaultCheck,
                      tableDataBackToRole: this.tableDataBackToRole,
                      checkedKeys,
                      defaultUnselectedMenus: RoleType.Resource.defaultUnselectedMenus,
                    });
                    break;
                  default:
                    console.error('form.type', this.form.type)
                    break;
                }
              },
            });

            this.$nextTick(() => {
              // document.querySelectorAll('.menu-tree .el-tree-node__content').forEach(item => {
              //   item.style.marginLeft = item.style.paddingLeft
              //   item.style.paddingLeft = '0px'
              // })
              this.$refs.menutree.setCheckedKeys(checkedKeys);
              this.$nextTick(() => {
                this.$refs.menutree.remove(devMenu);
                this.initMenuTree = true;
              });
              resolve()
            })
          } else {
            reject()
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      })
    },
    getTopoCategoryTree(data) {
      const tableData = [];
      let resourceIdMap = {};

      if (this.form.type === 'ipRange') {
        data = data.filter(item => item.label !== "全网拓扑");
      }

      data.forEach((node) => {
        const { resourceId } = node;

        if (!resourceIdMap[resourceId]) {
          resourceIdMap[resourceId] = true;

          const permissionList = [
            {
              label: '查看', permission: `${topo}:id:${resourceId}:view`, key: _viewId,
            },
            {
              label: '编辑', permission: `${topo}:id:${resourceId}:edit`, key: _updateId,
            },
            {
              label: '删除', permission: `${topo}:id:${resourceId}:del`, key: _deleteId,
            },
          ];

          permissionList.forEach((item) => {
            const { permission, key } = item;
            const target = this.allTopoPermissions[permission];

            if (target)
              node[key] = target.id;
          });

          node._check = {
            view: this.tableDataBackToRole.permissionIdList.includes(node[_viewId]),
            update: this.tableDataBackToRole.permissionIdList.includes(node[_updateId]),
            delete: this.tableDataBackToRole.permissionIdList.includes(node[_deleteId])
          };

          node._disabled = { view: false, update: true, delete: true };

          // 若check查看，则编辑和删除取消禁用；
          // 若取消check查看则编辑和删除禁用；
          node._disabled.update = !node._check.view;
          node._disabled.delete = !node._check.view;
          // 网段权限角色禁止删除
          if (this.form.type === 'ipRange') {
            node._disabled.delete = true;
          }

          tableData.push(node);
        }
      });

      tableData.forEach((node) => {
        const { _check } = node;

        ["view", "update", "delete"].forEach((key) => {
          this.topoPermission.checkAll[key] = this.topoPermission.checkAll[key] && _check[key];

          if (_check[key]) {
            this.topoPermission.indeterminate[key] = true;
          }
        });
      });

      ["view", "update", "delete"].forEach((key) => {
        if (this.topoPermission.checkAll[key]) {
          this.topoPermission.indeterminate[key] = false;
        }
      });

      // 若check查看，则编辑和删除取消禁用；
      // 若取消check查看则编辑和删除取消选中且禁用；
      this.topoPermission.disableAll.update = !this.topoPermission.checkAll.view;
      this.topoPermission.disableAll.delete = !this.topoPermission.checkAll.view;

      this.topoPermission.tableData = tableData;
      // 根据拓扑图顺序处理数据排序
      this.sortAndCheckTopoTable();
    },
    initCheckMenu(datas, type) {
      for(let i = 0; i < datas.length; i++) {
        const data = datas[i]
        if(data.viewId) {
          if(type == 'menu') {
            this.tableDataBackToRole.permissionIdList.includes(data.viewId) && this.$refs.menutree.setChecked(data.id, true, false);
          } else {
            this.tableDataBackToRole.permissionIdList.includes(data.viewId) && this.$refs.resourcetree.setChecked(data.id, true, false);
          }
        }
        // if(data.actions && data.actions.length > 0) {
        //   this.$nextTick(() => {
        //     this.checkMenu(this.tableDataBackToRole.permissionIdList, data, type)
        //   })
        // }
        if(data.children && data.children.length > 0) {
          this.initCheckMenu(data.children, type)
        }
      }
    },
    addPermissionId(datas, type, level) {
      if(type === 'menu') {
        if(this.menuLevel < level) {
          this.menuLevel = level
        }
      } else {
        if(this.resourceLevel < level) {
          this.resourceLevel = level
        }
      }
      for(let i = 0; i < datas.length; i++) {
        const data = datas[i]
        data.disabled = false
        if(type === 'resource') {
          data.actions = [
            {label: '新增', type: "add", permission: 'cmdb:resource:'+data.name+':add'},
            {label: '编辑', type: "edit", permission: 'cmdb:resource:'+data.name+':edit'},
            {label: '删除', type: "del", permission: 'cmdb:resource:'+data.name+':del'},
          ]

          const excludeMetas = ["Link", "Subnet", "macDevice", "hubDevice"];
          const isExcludes = excludeMetas.some((excludeMeta) =>
            this.__isMeta(data.name, excludeMeta)
          );
          if (!isExcludes) {
            data.actions.push({
              label: "刷新",
              type: "discover",
              permission: "cmdb:resource:" + data.name + ":discover",
            });
          }

          if(this.allResourcePermissions['cmdb:resource:'+data.name+':view']) {
            data.viewId = this.allResourcePermissions['cmdb:resource:'+data.name+':view'].id
          }
          if(data.actions && data.actions.length > 0) {
            data.actions.forEach(item => {
              if(item.permission) {
                const action = this.allResourcePermissions[item.permission]
                action && (item.id = action.id)
              }
            })
          }
        } else {
          if(this.allMenuPermissions[data.permission]) {
            data.viewId = this.allMenuPermissions[data.permission].id
          }
          if(data.actions && data.actions.length > 0) {
            data.actions.forEach(item => {
              if(item.permission) {
                const action = this.allMenuPermissions[item.permission]
                action && (item.id = action.id)
              }
            })
          }
        }
        if(data.children && data.children.length > 0) {
          this.addPermissionId(data.children, type, level + 1)
        }
      }
    },
    disabledIpRangeMenuContent({data, action}) {
      if (this.form.type !== 'ipRange') {
        return;
      }
      // 网段限定角色系统管理二级菜单不可用
      if (onlyReadMenuIpRange.includes(data.name)) {
        action.id = null;
      }
      // 网段限定角色无新增拓扑权限
      if (data.name === 'topology' && action.name === 'add') {
        action.id = null;
      }
    },

    disabledResourceMenuContent({data, action}) {
      if (this.form.type !== 'resource') {
        return;
      }
      // 资源限定角色系统管理二级菜单不可用
      if (RoleType.Resource.disabledMenuAction.includes(data.name)) {
        action.id = null;
      }

    },
    loadPageAll(config) {
      accountService.queryAccount({flag:"1",...config}).then(res => {
        if (res.status == 200) {
          this.pageAll = res.data.rows
          this.tableConfigAll.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    renderMenuContent(h, { node, data, store }) {
      let isCheck = node.checked
      let create = null
      let update = null
      if(data.actions && data.actions.length > 0) {
        for(let action of data.actions) {
          if(action.label == '新增') {
            create = action
          } else if(['编辑', '修改'].includes(action.label)) {
            update = action
          }
          this.disabledIpRangeMenuContent({data, action});
          this.disabledResourceMenuContent({data, action});
        }
      }
      return (
        <span class="custom-tree-node">
          {/* <hite-tooltip content={node.label} placement="top"> */}
            <span class="node-label" style={'width:' + (114 + (this.menuLevel - node.level)*24) + 'px'}>{node.label}</span>
          {/* </hite-tooltip> */}
          {
            node.isLeaf && isCheck && data.actions && data.actions.length > 0 &&
            <span class="node-btns">
              <hite-checkbox-group class="check-group" value={this.tableDataBackToRole.permissionIdList} onInput={vs => {this.tableDataBackToRole.permissionIdList=vs.filter(v => v != null && v != '')}}
                onChange={vs => {this.checkCreateCheckbox(vs, create, update)}}
                >
                {
                  data.actions.map(action => (
                    <hite-checkbox label={action.id} key={action.id} disabled={action.id == null || action.id == '' || (update && update.id == action.id && create && this.tableDataBackToRole.permissionIdList.includes(create.id))}>{action.label}</hite-checkbox>
                  ))
                }
              </hite-checkbox-group>
              {
                this.menuRowPermission[data.name] && <a style="color:#18AFFF" class="row-permission" onClick={ () => this.openMenuRowPermission(data) }>行权限配置</a>
              }
            </span>
          }
        </span>
      );
    },
    renderResourceContent(h, { node, data, store }) {
      let isCheck = node.checked
      let create = null
      let update = null
      if(data.actions && data.actions.length > 0) {
        for(let action of data.actions) {
          if(action.label == '新增') {
            create = action
          } else if(action.label == '编辑') {
            update = action
          }
        }
      }
      return (
        <span class="custom-tree-node">
          {/* <hite-tooltip content={node.label} placement="top"> */}
            <span class="node-label" style={'width:' + (114 + (this.resourceLevel - node.level)*24) + 'px'}>{node.label}</span>
          {/* </hite-tooltip> */}
          {
            isCheck && data.actions && data.actions.length > 0 &&
            <span class="node-btns">
              <hite-checkbox-group class="check-group" value={this.tableDataBackToRole.permissionIdList} onInput={vs => this.handleResourceCheckboxGroupChange({ vs, node, data })}>
                {
                  data.actions.map((action) => (
                    <hite-checkbox
                      label={action.id}
                      key={action.id}
                      disabled={action.id == null || action.id == "" || (update && update.id == action.id && create && this.tableDataBackToRole.permissionIdList.includes(create.id))}
                      onChange={(checked) =>
                        this.handleResourceCheckboxChange({ checked, action, node, data })
                      }
                    >
                      {action.label}
                    </hite-checkbox>
                  ))
                }
              </hite-checkbox-group>
              {/* <a style="color:#18AFFF" class="row-permission" onClick={ () => this.openRowPermission(data) }>行权限配置</a> */}
            </span>
          }
        </span>
      );
    },
    handleResourceCheckboxGroupChange({ vs }) {
      this.tableDataBackToRole.permissionIdList = vs.filter(v => v != null && v != '');
    },
    handleResourceCheckboxChange({ checked, action, node, data }) {
      const { type: actionType } = action;
      const actionTypesToChange = [ actionType ]; // changeActionType 当前点击的类型

      if (actionType === "add") { // 点击新增同时勾选编辑
        actionTypesToChange.push("edit");
      }

      const actionIds = [];

      // 收集子节点的所有actionId
      preorderTraversal({
        root: data,
        cb: ({ node }) => {
          const actions = getArray(node.actions);

          actions.forEach((action) => {
            const { type, id } = action;
            // 收集当前点击类型的 actionId
            if (actionTypesToChange.includes(type) && id != null && id !== "") {
              actionIds.push(id);
            }
          });
        },
      });

      if (actionIds.length > 0) {
        // array转set
        const permissionIdSet = new Set(this.tableDataBackToRole.permissionIdList);

        actionIds.forEach((actionId) => {
          if (checked) {
            permissionIdSet.add(actionId);
          } else {
            permissionIdSet.delete(actionId);
          }
        });

        this.tableDataBackToRole.permissionIdList = Array.from(permissionIdSet);
      }
    },
    openMenuRowPermission(data) {
      this.rowPermissionType = 'menu'
      this.rowPermission = {
        name: data.permission,
        label: data.title
      }
      const rps = this.menuRowPermission[data.name]
      if(rps && rps.length > 0) {
        this.columns = []
        rps.forEach(rp => {
          this.columns.push({label: rp.label, value: rp.name, type: rp.type, enum: rp.enum })
        })
        const permissionObj = this.dataPermissionObj[this.rowPermission.name]
        this.vmodel = permissionObj? JSON.parse(JSON.stringify(permissionObj.dataExpression)): null
        this.dialogRowPermissonVisible = true
      }
    },
    openRowPermission(data) {
      this.rowPermissionType = 'resource'
      this.rowPermission = {
        name: data.name,
        label: data.label,
        id: data.id,
      }
      this.columns = []
      for (var key in data.properties){
        this.columns.push({ label: data.properties[key].label, value: data.properties[key].name });
      }
      //this.columns = data.fields.map(item => ({value: item.name, label: item.label}))
      const permissionObj = this.dataPermissionObj['cmdb:resource:'+this.rowPermission.name+':view']
      this.vmodel = permissionObj? JSON.parse(JSON.stringify(permissionObj.dataExpression)): null
      this.dialogRowPermissonVisible = true
    },
    closeRowPermisson(){
      this.vmodel = null
      this.dialogRowPermissonVisible = false;
    },
    checkMenu(v, data, type) {
      let isCheck = false
      for(let i = 0; i < data.actions.length; i++) {
        if(v.includes(data.actions[i].id)) {
          isCheck = true
          break
        }
      }
      if(type == 'menu') {
        this.$refs.menutree.setChecked(data.id, isCheck, false);
      } else {
        this.$refs.resourcetree.setChecked(data.id, isCheck, false);
      }
    },
    confirmRowPermission() {
      this.dialogRowPermissonVisible = false
      if(this.vmodel) {
        const code = this.rowPermissionType === 'resource'? ('cmdb:resource:'+this.rowPermission.name+':view'): this.rowPermission.name

        const findPermisson = this.tableDataBackToRole.dataPermissionList.find(item => item.name === code)
        const dataObj = {
          dataExpression: JSON.parse(JSON.stringify(this.vmodel)),
          label: this.rowPermission.label,
          name: code,
          id: findPermisson? findPermisson.id: undefined,
          resourceId: this.rowPermission.id,
        }
        this.dataPermissionObj[code] = dataObj
        if(!findPermisson) { // 新增的
          this.tableDataBackToRole.dataPermissionList.push(dataObj)
        } else { // 编辑的
          findPermisson.dataExpression = JSON.parse(JSON.stringify(this.vmodel))
          findPermisson.resourceId = this.rowPermission.id;
        }
      }
      this.vmodel = null
    },
    handleCheck(data, { checkedKeys }) {
      const checks = checkedKeys.includes(data.id);
      const selectedDataList = [];
      levelOrderTraversal({
        root: data,
        cb({ node }) {
          if (!node.disabled) {
            selectedDataList.push(node);
          }
        },
      });

      if(checks) {
        selectedDataList.forEach((nodeData) => {
          if(nodeData.viewId && !this.tableDataBackToRole.permissionIdList.includes(nodeData.viewId))
            this.tableDataBackToRole.permissionIdList.push(nodeData.viewId)
        });
      } else {
        selectedDataList.forEach((nodeData) => {
          if(nodeData.viewId && this.tableDataBackToRole.permissionIdList.includes(nodeData.viewId))
            this.tableDataBackToRole.permissionIdList.splice(this.tableDataBackToRole.permissionIdList.indexOf(nodeData.viewId), 1)
        });
      }

      if (["ipRange", 'resource'].includes(this.form.type)) {
        if (data.type === 'group' && data.children.length > 0) {
          const signalNode = data.children.find(item => item.viewId && !item.disabled);
          if (signalNode) {
            if (checkedKeys.includes(signalNode.id)) {
              selectedDataList.forEach((nodeData) => {
                if(nodeData.viewId && !this.tableDataBackToRole.permissionIdList.includes(nodeData.viewId))
                  this.tableDataBackToRole.permissionIdList.push(nodeData.viewId)
              });
            } else {
              // 反选不用处理，走 checks = false 的逻辑
            }
          }
        }
      }

      this.unsave = true;

      // setCheckedKeys 会触发 menuCheckChange, 所以需要等初始化完成后仅在用户操作下执行后续
      if (this.initMenuTree) {
        if (this.form.type ==='resource') {
          this.resourceRoleSpecialChange(data, checks);
        }
      }
    },

    resourceRoleSpecialChange(data, checks) {
      /**
       * 遍历 menuTreeData 中的树结构，找到 name === 'tool' 的节点， 当checks 为 true 时，将找到的节点 disabled 改为 true,
       * 同时选中访问凭据菜单 data.name === "visitKey"，并且访问凭据置为只读，
       * 只读通过disabled 实现，选中通过  $refs.menutree.setCheckedKeys 设置
       * 当取消勾选工具管理菜单时，访问凭据取消只读
       */

      // 遍历 menuTreeData 查找 name === 'tool' 的节点
      const traverse = (nodes) => {
        if (!nodes || !Array.isArray(nodes)) return null;

        for (const node of nodes) {
          if (node.name === 'tool') {
            // 当checks为true时，将tool节点disabled改为true
            if (checks) {
              // node.disabled = true;

              // 同时选中访问凭据菜单 data.name === "visitKey"
              // 并且访问凭据置为只读
              this.selectAndDisableVisitKey(data);
            } else {
              // 当取消勾选工具管理菜单时，访问凭据取消只读
              // node.disabled = false;
              if (data.name !== 'ciSetting') {
                this.enableVisitKey();
              }
            }
            break;
          }

          // 递归遍历子节点
          if (node.children && node.children.length > 0) {
            traverse(node.children);
          }
        }
      };

      traverse(this.menuTreeData);
    },

    // 辅助方法：选中并禁用访问凭据菜单
    selectAndDisableVisitKey(data) {
      const traverse = (nodes) => {
        if (!nodes || !Array.isArray(nodes)) return null;

        for (const node of nodes) {
          if (node.name === 'visitKey' && data.name === 'tool') {
            // 只有当访问凭据菜单被联动选中时，才禁用它
            // if (data.name !== 'visitKey') {
              // 设置访问凭据菜单为只读（disabled）
              node.disabled = true;
            // }

            // 选中访问凭据菜单
            if (node.id && this.$refs.menutree) {
              const checkedKeys = this.$refs.menutree.getCheckedKeys();
              if (!checkedKeys.includes(node.id)) {
                checkedKeys.push(node.id);
                this.$refs.menutree.setCheckedKeys(checkedKeys);
              }
            }

            // 如果有viewId，也加入权限列表
            if (node.viewId && !this.tableDataBackToRole.permissionIdList.includes(node.viewId)) {
              this.tableDataBackToRole.permissionIdList.push(node.viewId);
            }
            break;
          }

          // 递归遍历子节点
          if (node.children && node.children.length > 0) {
            traverse(node.children);
          }
        }
      };

      traverse(this.menuTreeData);
    },

    // 辅助方法：启用访问凭据菜单（取消只读）
    enableVisitKey() {
      const traverse = (nodes) => {
        if (!nodes || !Array.isArray(nodes)) return null;

        for (const node of nodes) {
          if (node.name === 'visitKey') {
            // 取消访问凭据菜单的只读状态
            node.disabled = false;
            break;
          }

          // 递归遍历子节点
          if (node.children && node.children.length > 0) {
            traverse(node.children);
          }
        }
      };

      traverse(this.menuTreeData);
    },
    getData() {
      return new Promise((resolve, reject) => {
        const p1 = roleService.queryRoleById(this.$route.params.id).then(res => {
          if (res.status === 200) {
            this.form = res.data ? res.data : {}
            if (this.form.ipRange) {
              this.form.ipRange = this.form.ipRange.split(',');
            }
            if (this.form.type === "resource") {
              this.tableDataBackToRole.resourceIds = res.data.resourceIds.split(',');
            }
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
        const p2 = this.loadPageSelected()
        const p3 = this.getPermissionByRoleId()
        Promise.allSettled([p1, p2, p3]).then(resolve, reject)
      })
    },

    loadPageSelected() {
      return roleService.getAccountsByRoleId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          if (res.data == null)
            return false
          this.tableAccountSelected = []
          for (let i = 0; i < res.data.length; i++) {
            res.data[i].notDelete = true;
            this.tableAccountSelected.push(res.data[i])
          }
          this.totalCountSelected = this.tableAccountSelected.length

        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },

    roleBack() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "role",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "role",
          },
          close: true,
        });
      }
    },
    roleAdd() {
      return this.$toPage("roleAdd");
    },
    handleSizeChangeSelected(val) {
      this.pageSizeSelected = val;
      this.currentPageSelected = 1;
    },
    handleCurrentChangeSelected(val) {
      this.currentPageSelected = val;
    },
    changeStatusColor(status) {
      if (status == "1") return "green-column";
      else return "red-column";
    },

    accountDel(row) {
      let id = row["id"];
      this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
      this.totalCountSelected = this.totalCountSelected - 1;
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },
    accountDelAll() {
      this.multipleSelectionSelected = []
      let selectionSelected = this.$refs.tableSelected.getSelection()
      this.multipleSelectionSelected = selectionSelected
      const length = this.multipleSelectionSelected.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionSelected[i].id;
        this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
        this.totalCountSelected = this.totalCountSelected - 1;
      }
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },

    checkRoleType() {
      return new Promise((resolve, reject) => {
        const validate = checkResourceRoleChange({
          accountDetailList:this.accountDetailList,
          tableAccountSelected: this.tableAccountSelected,
          type: this.form.type
        })
        console.log(`☢️ ~ validate:`, validate)
        if (!validate) {
          this.$hiteConfirm('此操作会删除以下账户的原有的角色绑定，是否继续？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(res => {
            resolve(true);
          }).catch(() => {
            reject(false);
          });
        } else {
          resolve(true);
        }
      });
    },

    async saveRole() {
      const ifSelectMenu = this.$refs.menutree.getCheckedKeys(true).length > 0;
      // 如果没有选中菜单
      if (!ifSelectMenu) {
        this.$message({
          message: '至少选中一个菜单',
          type: 'warning',
        })
        return false
      }
      let result = true;
      if (!result) {
        return false;
      }

      await this.checkRoleType();

      if (this.form.type === 'resource') {
        // 这里有个隐患是，一旦接口保存失败那此时切换权限模板，权限也不正常了，因为被下面方法修改
        // 后续如果有此类问题，在接口失败后，直接reload 页面得了。估计这个bug很难发现
        // this.writePermissionIdList();
      }

      if (this.form.label == "") {
        this.form.label = this.form.name
      }
      this.tableDataBackToRole["id"] = this.$route.params.id
      this.tableDataBackToRole["name"] = this.form.name;
      this.tableDataBackToRole["label"] = this.form.label;
      this.tableDataBackToRole["description"] = this.form.description;
      this.tableDataBackToRole["flag"] = this.form.flag;
      this.tableDataBackToRole["accountIdList"] = []
      this.tableDataBackToRole["type"] = this.form.type;
      if (this.form.type === 'ipRange') {
        this.tableDataBackToRole["ipRange"] = this.form.ipRange?.join(",");
      }
      for (let i = 0; i < this.tableAccountSelected.length; i++) {
        this.tableDataBackToRole["accountIdList"].push(this.tableAccountSelected[i].id)
      }
      //this.tableDataBackToRole["permission"] = [];

      const params = structuredClone(this.tableDataBackToRole);
      if (params.type === 'resource') {
        params.resourceIds = params.resourceIds.join(",");
      }

      roleService.editRole(params).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '保存成功',
            type: 'success'
          });
          // roleService.refreshCache(this.$route.params.id)
          // this.$toPage({ name: "role", }, true)
          this.getData().then(() => {
            this.$nextTick(() => {
              this.unsave = false
            })
          });
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    async writePermissionIdList() {
      // 好像这个方法用不到了。因为后端根据resouceIds 做了过滤，前端默认给全部查看权限即可
      const res = await this.getResourceMetaClass();
      if (res.data.length === 0) {
        return;
      }
      // 获取不重复的资源类型
      const metaClassList = new Set(res.data.map(item => item.metaClass));
      // 资源限定的角色类型，需要以下处理：
      // 1. 获取 allResourcePermissions 对象下所有的 id
      // 2. 清空 tableDataBackToRole.permissionIdList 包含的第一步获取的id
      // 3. 根据 metaClassList 查找 allResourcePermissions 中的 cmdb:resource:{metaclassItem}:view 的 id，
      // 放入 tableDataBackToRole.permissionIdList 中

      // 1. 获取 allResourcePermissions 对象下所有的 id
      const allResourcePermissionIds = Object.values(this.allResourcePermissions)
        .map(permission => permission.id);

      // 2. 清空 tableDataBackToRole.permissionIdList 包含的第一步获取的id
      this.tableDataBackToRole.permissionIdList = this.tableDataBackToRole.permissionIdList
        .filter(id => !allResourcePermissionIds.includes(id));

      // 3. 根据 metaClassList 查找 allResourcePermissions 中的 cmdb:resource:{metaclassItem}:view 的 id，
      // 放入 tableDataBackToRole.permissionIdList 中
      for (const metaClassItem of metaClassList) {
        const permissionName = `cmdb:resource:${metaClassItem}:view`;
        if (this.allResourcePermissions[permissionName]) {
          this.tableDataBackToRole.permissionIdList.push(
            this.allResourcePermissions[permissionName].id
          );
        }
      }
    },
    getResourceMetaClass() {
      return resourceService.getResourcePeekById(this.tableDataBackToRole.resourceIds);
    },

    chooseAccountAll() {
      this.multipleSelectionAll = []
      let selectionAll = this.$refs.tableAll.getSelection()
      this.multipleSelectionAll = selectionAll
      let selected = []
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        selected.push(this.multipleSelectionAll[i].id)
      for (let i = 0; i < this.tableAccountSelected.length; i++)
        if (selected.indexOf(this.tableAccountSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.tableAccountSelected[i].id), 1)
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        if (selected.indexOf(this.multipleSelectionAll[i].id) != -1)
          this.tableAccountSelected.push(this.multipleSelectionAll[i])
      this.totalCountSelected = this.tableAccountSelected.length;
      this.dialogTableVisible = false

      this.getAccountDetail();
    },
    getAccountDetail() {
      const accountIds = getArray(this.tableAccountSelected, []).map(item => item.id);
      accountService.getRolesByAccountIds(accountIds).then(res => {
        if (res.status === 200) {
          this.accountDetailList = res.data;
        }
      })
    },
    handleTopoCheckAllChange(data) {
      this.unsave = true;
    },
    handleTopoCheckChange({ row, property, value }) {
      this.unsave = true;
      const key = type2Key[property];
      const permissionId = row[key];

      if (row._disabled[property]) {
        // 禁用的权限，不能操作
        return;
      }

      if (permissionId != null) {
        const index = this.tableDataBackToRole.permissionIdList.indexOf(permissionId);

        if (!value && index > -1) {
          this.tableDataBackToRole.permissionIdList.splice(index, 1);
        } else if (value && index === -1) {
          this.tableDataBackToRole.permissionIdList.push(permissionId);
        }
      }
    },
    loadResourceConfig() {
      const meta = this.rowPermission.name || "Resource";
      let formName = this.__getMetaForm(meta, "RESOURCE", "config");
      if (formName == null || formName == "") {
        return;
      }
      return formService.get(formName).then(res => {
        if (res.status == 200) {
          this.resourceConfig = this.__parseTableConfig(res.data.tableConfig, {});
          this.resourceConfig.selectMode = false;
        } else {
          this.$error("加载表单失败", res);
        }
      }).catch(err => {
        this.$error("加载表单失败", err);
      });
    },
    openResourceDialog() {
      this.loadResourceConfig()
        .then(() => {
          this.dialogResourceVisible = true;
        });
    },
    closeResource() {
      this.dialogResourceVisible = false;
      this.resourcePage = [];
    },
    loadResourcePage(config) {
      const meta = this.rowPermission.name || "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      let model = JSON.parse(JSON.stringify(config));

      if (this.vmodel?.filters.length > 0) {
        model.filters = this.__andFilters(model.filters, this.vmodel?.filters);
      }

      formDataService.page(formName, model, meta).then(res => {
        if (res.status == 200) {
          this.resourcePage = res.data.rows;
          this.resourceConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      })
    },
    checkCreateCheckbox(vs, create, update) {
      if(create && update && vs.includes(create.id)) {
        if(!vs.includes(update.id)) {
          vs.push(update.id)
        }
      }
    },
    roleTemplateChange(val) {
      // !roleEdit 这里由于禁用并不会执行，就先不按照 roleAdd 同步了
      // 自定义权限
      if (val === 'custom') {
        this.topoPermission.tableData = this.copyData.topo;
        this.getMenuTree();
      }
      // 资源限定权限
      if (val === 'ipRange') {
        this.copyTopoTableData();
        this.getMenuTree();
      }
    },
    copyTopoTableData() {
      this.copyData.topo = structuredClone(this.topoPermission.tableData);
      // 过滤掉label为"全网拓扑"或符合IP子网格式的数据
      const filteredData = this.filterTopoTableData(structuredClone(this.copyData.topo));
      this.topoPermission.tableData = filteredData;
    },
    filterTopoTableData(topoTableData) {
      if (!topoTableData) {
        return;
      }
      const filteredData = topoTableData.filter(item => {
        // 检查是否为"全网拓扑"
        if (item.label === "全网拓扑") {
          return false;
        }
        // 检查是否符合IP子网格式 (如: 1.1.1.0/24)
        const ipSubnetRegex = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\/\d{1,2}$/;
        if (ipSubnetRegex.test(item.label)) {
          // 进一步验证IP地址的有效性
          const ipParts = item.label.split('/')[0].split('.');
          const subnetMask = parseInt(item.label.split('/')[1]);
          const areValidIPParts = ipParts.every(part => parseInt(part) >= 0 && parseInt(part) <= 255);
          const isValidSubnetMask = subnetMask >= 0 && subnetMask <= 32;
          if (areValidIPParts && isValidSubnetMask) {
            return false;
          }
        }
        return true;
      });
      return filteredData;
    },
    sortAndCheckTopoTable(){
      const idList = this.topoPermission.tableData.map(item => item.resourceId);
      getByIdList(idList).then(res => {
        // 按照返回顺序排序
        if (res.status == 200) {
          const sortArr = [];
          res.data.forEach(item => {
            const findItem = this.topoPermission.tableData.find(i => i.resourceId == item.id);
            if (item.type === 'role' && this.form.name === item.name) {
              // 资源限定：拓扑不可取消查看
              findItem._disabled.view = true;
              // findItem._disabled.update = false;
            }
            sortArr.push(findItem);
          })

          this.topoPermission.tableData = this.filterTopoTableData(sortArr);
        }
      })
    },
    handlePageUpdate(newPageData, options) {
      // 当子组件发出 update:page 事件时，这个方法会被调用
      // 同时，由于使用了 .sync 修饰符，myPageData 会自动更新为新值
      if (newPageData.length > 0) {
        const newResourceIds = newPageData.map(item => item.id);
        this.tableDataBackToRole.resourceIds = newResourceIds;
        if (!options?.init) {
          this.unsave = true;
        }
      }
    }
  },
};
