import roleService from "@/api/systemSetting/role/roleService";
import menuService from '@/api/systemSetting/menu/menuService.js';
import permissionService from '@/api/permission/permissionService.js';
import rowPermission from "@/api/data/rowPermission.json";
import formService from "@/api/form/formService";
import formDataService from "@/api/form/formDataService.js";
import { debounce } from "lodash";
import { postOrderTraversal, flatTree } from "@/utils/tree";
import { getArray } from "@/utils/index";
import { getCategoryTree } from "@/api/topology";
import TopoTable from "./components/topoTable";
import { topo, _viewId, _updateId, _deleteId, type2Key, checkedKeysSet, defaultIpRangeRoleCheckedKeys,
  RoleType
} from "./utils/constant";
import { ignoreMenu } from "@/views/frame/constant";
import { resourceRule } from "./utils/roleType";
import ResourcePicker from "./components/resourcePicker/index.vue";
import { filterTreeData } from "./utils/format";

export default {
  name: 'roleInfo',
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
        updatedTime: ""
      },
      tableAccountSelected: [],

      currentPageSelected: 1,
      totalCountSelected: 0,
      pageSizesSelected: [15, 30, 50, 100],
      pageSizeSelected: 15,

      tableConfigSelected: {
        selectMode: "null",
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == 'status') {
            if (row.status == "1") {
              return { color: "#59E443" }
            } else {
              return { color: "#E46043" }
            }
          }
        },
        columns: [{ name: "name", label: "账户", width: 100, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status" },
        { name: "mobile", label: "手机号", width: 110 },
        { name: "userName", label: "人员", width: 100, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      permissionIdList: [],
      dataPermissionList: [],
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
      resourceIds: [],
    }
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
    this.getData()
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      this.getPermissionByRoleId()
    },
    getPermissionByRoleId() {
      permissionService.getPermissionByRoleId([this.$route.params.id]).then(res => {
        if (res.status == 200) {
          this.rolePermissions = {}
          this.permissionIdList = []
          this.dataPermissionList = []
          res.data && res.data.forEach(item => {
            if (item.type !== 'data') {
              this.permissionIdList.push(item.id)
            } else {
              const dataObj = {
                dataExpression: item.dataExpression,
                id: item.id,
                label: item.label,
                name: item.name
              }
              this.dataPermissionList.push(dataObj)
              this.dataPermissionObj[item.name] = dataObj
            }
          })
          permissionService.getPermissionByType({ type: 'menu' }).then(res => {
            if (res.status == 200) {
              this.allMenuPermissions = {}
              res.data.forEach(item => {
                this.allMenuPermissions[item.name] = item
              })
              this.getMenuTree()
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
          permissionService.getPermissionByType({ type: 'cmdb' }).then(res => {
            if (res.status == 200) {
              this.allResourcePermissions = {}
              res.data.forEach(item => {
                this.allResourcePermissions[item.name] = item
              })
              this.getResourceTree()
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
          // topo
          permissionService.getPermissionByType({ type: topo }).then(res => {
            if (res.status == 200) {
              this.allTopoPermissions = {}
              res.data.forEach(item => {
                this.allTopoPermissions[item.name] = item
              })
              this.getTopoCategoryTree(res.data)
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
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
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getResourceTree() {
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
          return;
        }
        // this.initCheckMenu(this.resourceTreeData, 'resource')
        document.querySelectorAll('.resource-tree .el-tree-node__content').forEach(item => {
          item.style.marginLeft = item.style.paddingLeft
          item.style.paddingLeft = '0px'
        })

        this.$refs.resourcetree.setCheckedKeys(checkedKeys);
      })
    },
    getMenuTree() {
      menuService.queryAllMenu().then(res => {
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
              if (parent) {
                parent.children.splice(parent.children.indexOf(node), 1);
              }
              return false;
            }

            if (ifDefaultChecked) {
              node.disabled = true;
              checkedKeys.push(node.id);

              // 将默认选中的节点放入数据中，保存时生效
              if (!this.permissionIdList.includes(node.viewId)) {
                this.permissionIdList.push(node.viewId);
              }
            } else if (this.permissionIdList.includes(node.viewId)) {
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
              parent?.children.splice(parent.children.indexOf(node), 1);
              return false;
            }

            if (this.permissionIdList.includes(node.viewId)) {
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

          const linkageCheck = {};
          this.menuTreeData = postOrderTraversal({
            root: res.data,
            cb: ({ node, level, parent }) => {

              // '工业大屏模板'
              if (ignoreMenu.includes(node.name) ) {
                parent.children.splice(parent.children.indexOf(node), 1);
                return false;
              }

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
                    tableDataBackToRole: {permissionIdList: this.permissionIdList},
                    checkedKeys,
                    defaultUnselectedMenus: RoleType.Resource.defaultUnselectedMenus,
                    linkageCheck,
                    operate: 'edit',
                  });
                  node.disabled = true;
                  break;
                default:
                  this.$message.error("暂不支持此类型");
                  break;
              }
            },
          });

          this.menuTreeData = filterTreeData({ treeData: this.menuTreeData });

          this.$nextTick(() => {
            document.querySelectorAll('.menu-tree .el-tree-node__content').forEach(item => {
              item.style.marginLeft = item.style.paddingLeft
              item.style.paddingLeft = '0px'
            })

            this.$refs.menutree.setCheckedKeys(checkedKeys);
            this.$nextTick(() => {
              this.$refs.menutree.remove(devMenu);
            });
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getTopoCategoryTree(data) {
      const tableData = [];
      let resourceIdMap = {};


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
            view: this.permissionIdList.includes(node[_viewId]),
            update: this.permissionIdList.includes(node[_updateId]),
            delete: this.permissionIdList.includes(node[_deleteId])
          };

          node._disabled = { view: true, update: true, delete: true };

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

      this.topoPermission.tableData = tableData;
    },

    filterTopoTableData(topoTableData) {
      const filteredData = topoTableData?.filter(item => {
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

    initCheckMenu(datas, type) {
      for (let i = 0; i < datas.length; i++) {
        const data = datas[i]
        if (data.viewId) {
          if (type == 'menu') {
            this.permissionIdList.includes(data.viewId) && this.$refs.menutree.setChecked(data.id, true, false);
          } else {
            this.permissionIdList.includes(data.viewId) && this.$refs.resourcetree.setChecked(data.id, true, false);
          }
        }
        // if(data.actions && data.actions.length > 0) {
        //   this.$nextTick(() => {
        //     this.checkMenu(this.permissionIdList, data, type)
        //   })
        // }
        if (data.children && data.children.length > 0) {
          this.initCheckMenu(data.children, type)
        }
      }
    },
    addPermissionId(datas, type, level) {
      if (type === 'menu') {
        if (this.menuLevel < level) {
          this.menuLevel = level
        }
      } else {
        if (this.resourceLevel < level) {
          this.resourceLevel = level
        }
      }
      for (let i = 0; i < datas.length; i++) {
        const data = datas[i]
        data.disabled = true
        if (type === 'resource') {
          data.actions = [
            { label: '新增', permission: 'cmdb:resource:' + data.name + ':add' },
            { label: '编辑', permission: 'cmdb:resource:' + data.name + ':edit' },
            { label: '删除', permission: 'cmdb:resource:' + data.name + ':del' },
          ]

          const excludeMetas = ["Link", "Subnet", "macDevice", "hubDevice"];
          const isExcludes = excludeMetas.some((excludeMeta) =>
            this.__isMeta(data.name, excludeMeta)
          );
          if (!isExcludes) {
            data.actions.push({
              label: "刷新",
              permission: "cmdb:resource:" + data.name + ":discover",
            });
          }

          if (this.allResourcePermissions['cmdb:resource:' + data.name + ':view']) {
            data.viewId = this.allResourcePermissions['cmdb:resource:' + data.name + ':view'].id
          }
          if (data.actions && data.actions.length > 0) {
            data.actions.forEach(item => {
              if (item.permission) {
                const action = this.allResourcePermissions[item.permission]
                action && (item.id = action.id)
              }
            })
          }
        } else {
          if (this.allMenuPermissions[data.permission]) {
            data.viewId = this.allMenuPermissions[data.permission].id
          }
          if (data.actions && data.actions.length > 0) {
            data.actions.forEach(item => {
              if (item.permission) {
                const action = this.allMenuPermissions[item.permission]
                action && (item.id = action.id)
              }
            })
          }
        }
        if (data.children && data.children.length > 0) {
          this.addPermissionId(data.children, type, level + 1)
        }
      }
    },
    renderMenuContent(h, { node, data, store }) {
      let isCheck = node.checked
      return (
        <span class="custom-tree-node">
          {/* <hite-tooltip content={node.label} placement="top"> */}
          <span class="node-label" style={'width:' + (114 + (this.menuLevel - node.level) * 24) + 'px'}>{node.label}</span>
          {/* </hite-tooltip> */}
          {
            node.isLeaf && isCheck && data.actions && data.actions.length > 0 &&
            <span class="node-btns">
              <hite-checkbox-group class="check-group" value={this.permissionIdList}>
                {
                  data.actions.map(action => (
                    <hite-checkbox label={action.id} key={action.id} disabled>{action.label}</hite-checkbox>
                  ))
                }
              </hite-checkbox-group>
              {
                this.menuRowPermission[data.name] && <a style="color:#18AFFF" class="row-permission" onClick={() => this.openMenuRowPermission(data)}>行权限配置</a>
              }
            </span>
          }
        </span>
      );
    },
    renderResourceContent(h, { node, data, store }) {
      let isCheck = node.checked
      return (
        <span class="custom-tree-node">
          {/* <hite-tooltip content={node.label} placement="top"> */}
          <span class="node-label" style={'width:' + (114 + (this.resourceLevel - node.level) * 24) + 'px'}>{node.label}</span>
          {/* </hite-tooltip> */}
          {
            isCheck && data.actions && data.actions.length > 0 &&
            <span class="node-btns">
              <hite-checkbox-group class="check-group" value={this.permissionIdList}>
                {
                  data.actions.map(action => (
                    <hite-checkbox label={action.id} key={action.id} disabled>{action.label}</hite-checkbox>
                  ))
                }
              </hite-checkbox-group>
              {/* <a style="color:#18AFFF" class="row-permission" onClick={ () => this.openRowPermission(data) }>行权限配置</a> */}
            </span>
          }
        </span>
      );
    },
    openMenuRowPermission(data) {
      this.rowPermissionType = 'menu'
      this.rowPermission = {
        name: data.permission,
        label: data.title
      }
      const rps = this.menuRowPermission[data.name]
      if (rps && rps.length > 0) {
        this.columns = []
        rps.forEach(rp => {
          this.columns.push({ label: rp.label, value: rp.name, type: rp.type, enum: rp.enum })
        })
        const permissionObj = this.dataPermissionObj[this.rowPermission.name]
        this.vmodel = permissionObj ? JSON.parse(JSON.stringify(permissionObj.dataExpression)) : null
        this.dialogRowPermissonVisible = true
      }
    },
    openRowPermission(data) {
      this.rowPermissionType = 'resource'
      this.rowPermission = {
        name: data.name,
        label: data.label
      }
      this.columns = []
      for (var key in data.properties) {
        this.columns.push({ label: data.properties[key].label, value: data.properties[key].name });
      }
      //this.columns = data.fields.map(item => ({value: item.name, label: item.label}))
      const permissionObj = this.dataPermissionObj['cmdb:resource:' + this.rowPermission.name + ':view']
      this.vmodel = permissionObj ? JSON.parse(JSON.stringify(permissionObj.dataExpression)) : null
      this.dialogRowPermissonVisible = true
    },
    closeRowPermisson() {
      this.vmodel = null
      this.dialogRowPermissonVisible = false;
    },
    checkMenu(v, data, type) {
      let isCheck = false
      for (let i = 0; i < data.actions.length; i++) {
        if (v.includes(data.actions[i].id)) {
          isCheck = true
          break
        }
      }
      if (type == 'menu') {
        this.$refs.menutree.setChecked(data.id, isCheck, false);
      } else {
        this.$refs.resourcetree.setChecked(data.id, isCheck, false);
      }
    },
    confirmRowPermission() {
      this.dialogRowPermissonVisible = false
      this.vmodel = null
    },
    getData() {
      roleService.queryRoleById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          if (this.form.ipRange) {
            this.form.ipRange = this.form.ipRange.split(',');
          }
          if (this.form.type === "resource") {
            this.resourceIds = res.data.resourceIds.split(',');
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
      this.loadPageSelected()
    },

    loadPageSelected() {
      roleService.getAccountsByRoleId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          if (res.data == null)
            return false
          this.tableAccountSelected = []
          for (let i = 0; i < res.data.length; i++)
            this.tableAccountSelected.push(res.data[i])
          this.totalCountSelected = this.tableAccountSelected.length

        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },

    roleBack() {
      this.$backPage({
        to: {
          name: "role",
        },
        close: true,
      });
    },
    roleAdd() {
      return this.$toPage("roleAdd");
    },
    roleEdit() {
      return this.$toPage({
        name: "roleEdit",
        params: {
          id: this.$route.params.id,
        },
      }, true)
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
    roleTemplateChange(val) {
      // 资源限定权限
      if (val === 'custom') {
        this.topoPermission.tableData = this.copyData.topo;
        this.getMenuTree();
      }
      // 自定义权限
      if (val === 'ipRange') {
        this.copyTopoTableData();
        this.copyMenuTableData();
      }
    },
  },
};
