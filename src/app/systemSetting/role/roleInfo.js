import roleService from "@/api/systemSetting/role/roleService";
import menuService from '@/api/systemSetting/menu/menuService.js';
import cmdbService from '@/api/cmdb/cmdbService.js';
import permissionService from '@/api/permission/permissionService.js';

export default {
  name: 'roleInfo',
  // cwt12.5修改点击事件后，子组件接收属性，categories遍历显示


  //这里是不能修改account的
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
      //这个是当前账户选择了什么role角色
      tableAccountSelected: [],


      currentPageSelected: 1,
      totalCountSelected: 0,
      pageSizesSelected: [10, 20, 30, 40],
      pageSizeSelected: 10,

      activeName1: ['1', '2', '3'],



      tableConfigSelected: {
        selectMode: "null",
        columns: [{ name: "name", label: "账户", width: 20, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 10, type: 'template' },
        { name: "mobile", label: "手机号", width: 20 },
        { name: "userName", label: "人员", width: 10, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      permissionIdList: [],
      dataPermissionList: [],
      menuTreeData: [],
      resourceTreeData: [],
      treeType: 'menu',
      allPermissions: {},
      rolePermissions: {},
      dialogRowPermissonVisible: false,
      vmodel: null,
      columns: [],
      dataPermissionObj: {},
      rowPermission: null,
      menuLevel: 1,
      resourceLevel: 1
    }
  },
  created() {
    //会查两遍getdata，但是还是需要！！！！！
    this.getData()
  },
  activated() {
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
            if(item.type !== 'data') {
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
          permissionService.getPermissionByType({}).then(res => {
            if (res.status == 200) {
              this.allPermissions = {}
              res.data.forEach(item => {
                this.allPermissions[item.name] = item
              })
              this.getMenuTree()
              this.getResourceTree()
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
              this.$message.error(res.message);
            }
          })
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getResourceTree() {
      this.resourceTreeData = this.resourceTreeData = this.$store.getters.resourceInfo["Resource"].children? this.$store.getters.resourceInfo["Resource"].children: []
      this.addPermissionId(this.resourceTreeData, 'resource', 1)
      this.$nextTick(() => {
        this.initCheckMenu(this.resourceTreeData, 'resource')
        document.querySelectorAll('.resource-tree .el-tree-node__content').forEach(item => {
          item.style.marginLeft = item.style.paddingLeft
          item.style.paddingLeft = '0px'
        })
      })
    },
    getMenuTree() {
      menuService.queryMenu().then(res => {
        if (res.status == 200) {
          this.menuTreeData = res.data
          this.addPermissionId(this.menuTreeData, 'menu', 1)
          this.$nextTick(() => {
            this.initCheckMenu(this.menuTreeData, 'menu')
            document.querySelectorAll('.menu-tree .el-tree-node__content').forEach(item => {
              item.style.marginLeft = item.style.paddingLeft
              item.style.paddingLeft = '0px'
            })
          })
        } else {
          this.$message.error(res.message);
        }
      })
    },
    initCheckMenu(datas, type) {
      for(let i = 0; i < datas.length; i++) {
        const data = datas[i]
        if(data.viewId) {
          if(type == 'menu') {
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
        data.disabled = true
        if(type === 'resource') {
          data.actions = [
            {label: '新增', permission: 'cmdb:resource:'+data.name+':create'},
            {label: '编辑', permission: 'cmdb:resource:'+data.name+':update'},
            {label: '删除', permission: 'cmdb:resource:'+data.name+':delete'}
          ]
          if(this.allPermissions['cmdb:resource:'+data.name+':view']) {
            data.viewId = this.allPermissions['cmdb:resource:'+data.name+':view'].id
          }
        } else {
          if(this.allPermissions[data.permission]) {
            data.viewId = this.allPermissions[data.permission].id
          }
        }
        if(data.actions && data.actions.length > 0) {
          data.actions.forEach(item => {
            if(item.permission) {
              const action = this.allPermissions[item.permission]
              action && (item.id = action.id)
            }
          })
        }
        if(data.children && data.children.length > 0) {
          this.addPermissionId(data.children, type, level + 1)
        }
      }
    },
    renderMenuContent(h, { node, data, store }) {
      let isCheck = node.checked
      return (
        <span class="custom-tree-node">
          {/* <hite-tooltip content={node.label} placement="top"> */}
            <span class="node-label" style={'width:' + (114 + (this.menuLevel - node.level)*24) + 'px'}>{node.label}</span>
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
              <hite-link type="primary" class="row-permission">行权限配置</hite-link>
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
            <span class="node-label" style={'width:' + (114 + (this.resourceLevel - node.level)*24) + 'px'}>{node.label}</span>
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
              <hite-link type="primary" class="row-permission" onClick={ () => this.openRowPermission(data) }>行权限配置</hite-link>
            </span>
          }
        </span>
      );
    },
    openRowPermission(data) {
      this.rowPermission = data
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
      this.vmodel = null
    },
    getData() {
      roleService.queryRoleById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          // this.$message({
          //   message: "获取此角色详细信息成功",
          //   type: 'success',
          // });
          this.form = res.data ? res.data : {}
          //this.loadPageSelected()
        } else {
          this.$message.error(res.message);
        }
      })
      this.loadPageSelected()
    },

    loadPageSelected() {
      roleService.getAccountsByRoleId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          // this.$message({
          //   message: "获取此角色有哪些账户成功",
          //   type: 'success',
          // });
          if (res.data == null)
            return false
          this.tableAccountSelected = []
          for (let i = 0; i < res.data.length; i++)
            this.tableAccountSelected.push(res.data[i])
          this.totalCountSelected = this.tableAccountSelected.length

        } else {
          this.$message.error(res.message);
        }
      })
    },

    roleBack() {
      this.$router.go(-1)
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
      })
    },

    // 每页显示的条数
    handleSizeChangeSelected(val) {
      // 改变每页显示的条数
      this.pageSizeSelected = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.currentPageSelected = 1;
    },
    // 显示第几页
    handleCurrentChangeSelected(val) {
      // 改变默认的页数
      this.currentPageSelected = val;
    },
    //改变状态颜色
    changeStatusColor(status) {
      if (status == "0") return "green-column";
      else return "red-column";
    },
  },
};