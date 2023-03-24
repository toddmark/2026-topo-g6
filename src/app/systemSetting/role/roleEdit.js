import roleService from "@/api/systemSetting/role/roleService";
import accountService from "@/api/systemSetting/account/accountService";
import menuService from '@/api/systemSetting/menu/menuService.js';
import cmdbService from '@/api/cmdb/cmdbService.js';
import permissionService from '@/api/permission/permissionService.js';

export default {
  name: 'roleEdit',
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

      //这里是存放新增的数据并传回Role界面的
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
      pageSizesSelected: [10, 20, 30, 40],
      pageSizeSelected: 10,

      //对话框显示全部role是否显示
      dialogTableVisible: false,
      activeName1: ['1', '2', '3'],
      rules: { name: [{ required: true, message: '请输入角色标识', trigger: 'blur' }] },



      multipleSelectionSelected: [],
      tableConfigSelected: {
        selectMode: "multi",
        columns: [{ name: "name", label: "账户", width: 20, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 10, type: 'template' },
        { name: "mobile", label: "手机号", width: 20 },
        { name: "userName", label: "人员", width: 10, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "account-del", isPermission: 'false', act: this.accountDel }],
          width: 100
        },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },

      multipleSelectionAll: [],
      tableConfigAll: {
        selectMode: "multi",
        columns: [{ name: "name", label: "账户", width: 20, type: "router", router: { name: "accountInfo", params: "id" } },
        { name: "status", label: "状态", width: 10, type: 'template' },
        { name: "mobile", label: "手机号", width: 20 },
        { name: "userName", label: "人员", search: false, width: 10, type: "router", router: { name: "personDetail", params: { paramKey: "id", key: "userId" } } },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      pageAll: [],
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
  deactivated() {
    this.dialogTableVisible = false
  },
  activated() {
    this.getData()
    //this.$refs.tableAll.reloadData();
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
    loadPageAll(config) {
      accountService.queryAccount(config).then(res => {
        if (res.status == 200) {
          this.pageAll = res.data.rows
          this.tableConfigAll.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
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
              <hite-checkbox-group class="check-group" value={this.tableDataBackToRole.permissionIdList} onInput={v => {this.tableDataBackToRole.permissionIdList=v}}>
                {
                  data.actions.map(action => (
                    <hite-checkbox label={action.id} key={action.id}>{action.label}</hite-checkbox>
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
              <hite-checkbox-group class="check-group" value={this.tableDataBackToRole.permissionIdList} onInput={v => {this.tableDataBackToRole.permissionIdList=v}}>
                {
                  data.actions.map(action => (
                    <hite-checkbox label={action.id} key={action.id}>{action.label}</hite-checkbox>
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
      if(this.vmodel) {
        const findPermisson = this.tableDataBackToRole.dataPermissionList.find(item => item.name === 'cmdb:resource:'+this.rowPermission.name+':view')
        if(!findPermisson) { // 新增的
          this.tableDataBackToRole.dataPermissionList.push({
            dataExpression: JSON.parse(JSON.stringify(this.vmodel)),
            label: this.rowPermission.label,
            name: 'cmdb:resource:'+this.rowPermission.name+':view'
          })
        } else { // 编辑的
          findPermisson.dataExpression = JSON.parse(JSON.stringify(this.vmodel))
        }
      }
      this.vmodel = null
    },
    menuCheckChange(data, checks) {
      if(checks) {
        if(data.viewId && !this.tableDataBackToRole.permissionIdList.includes(data.viewId)) 
          this.tableDataBackToRole.permissionIdList.push(data.viewId)
      } else {
        if(data.viewId && this.tableDataBackToRole.permissionIdList.includes(data.viewId))
          this.tableDataBackToRole.permissionIdList.splice(this.tableDataBackToRole.permissionIdList.indexOf(data.viewId), 1)
      }
    },
    resourceCheckChange(data, checks) {
      if(checks) {
        if(data.viewId && !this.tableDataBackToRole.permissionIdList.includes(data.viewId)) 
          this.tableDataBackToRole.permissionIdList.push(data.viewId)
      } else {
        if(data.viewId && this.tableDataBackToRole.permissionIdList.includes(data.viewId))
          this.tableDataBackToRole.permissionIdList.splice(this.tableDataBackToRole.permissionIdList.indexOf(data.viewId), 1)
      }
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



    //删除全部和删除单个分开
    accountDel(row) {

      let id = row["id"];
      this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
      this.totalCountSelected = this.totalCountSelected - 1;
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空      
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },
    //多选删除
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
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },

    //保存账号信息并跳转Account界面并传数据过去
    saveRole() {
      if (this.form.label == "")
        this.form.label = this.form.name
      this.tableDataBackToRole["id"] = this.$route.params.id
      //this.tableDataBackToRole["id"] = parseInt(this.$route.params.id)
      this.tableDataBackToRole["name"] = this.form.name;
      this.tableDataBackToRole["label"] = this.form.label;
      this.tableDataBackToRole["description"] = this.form.description;
      this.tableDataBackToRole["flag"] = this.form.flag;
      this.tableDataBackToRole["accountIdList"] = []
      for (let i = 0; i < this.tableAccountSelected.length; i++) {
        this.tableDataBackToRole["accountIdList"].push(this.tableAccountSelected[i].id)
      }
      //this.tableDataBackToRole["permission"] = [];      


      //判断是否重复要传入后台
      roleService.editRole(this.tableDataBackToRole).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '编辑成功',
            type: 'success',
            onClose: () => {
              roleService.refreshCache(this.$route.params.id)
              // this.$router.go(-1)
              this.$toPage({ name: "role", }, true)
            }
          });
        } else {
          this.$message.error(res.message);
        }
      })

    },

    chooseAccountAll() {

      this.multipleSelectionAll = []
      let selectionAll = this.$refs.tableAll.getSelection()
      this.multipleSelectionAll = selectionAll
      let selected = []
      //选择的id有什么
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        selected.push(this.multipleSelectionAll[i].id)
      //删除tableDataAccountSelected已有的id
      for (let i = 0; i < this.tableAccountSelected.length; i++)
        if (selected.indexOf(this.tableAccountSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.tableAccountSelected[i].id), 1)
      //赋予tableDataAccountSelected值
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        if (selected.indexOf(this.multipleSelectionAll[i].id) != -1)
          this.tableAccountSelected.push(this.multipleSelectionAll[i])
      //给pagination用的
      this.totalCountSelected = this.tableAccountSelected.length;
      this.dialogTableVisible = false
    }
  },
};