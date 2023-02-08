import LeftRightTemplate from '@/components/template/left-right-template';
import menuService from '@/api/systemSetting/menu/menuService.js';
import roleService from "@/api/systemSetting/role/roleService";

export default {
    name: "menu",
    components: {
      LeftRightTemplate
    },
    data(){
      const validateUiType = (rule, value, callback) => {
        if (!this.isSelectNodeLeaf) {
          callback()
          return
        } 
        if (value === '') {
          callback(new Error('请选择界面类型'))
        } else {
          callback();
        }
      }
      const validateDashBoardId = (rule, value, callback) => {
        if (!this.isSelectNodeLeaf || this.form.uiType !== '仪表盘') {
          callback()
          return
        } 
        if (value === '') {
          callback(new Error('请选择仪表盘'))
        } else {
          callback();
        }
      }
      const validateUrl = (rule, value, callback) => {
        if (!this.isSelectNodeLeaf || this.form.uiType !== '外部页面') {
          callback()
          return
        } 
        if (value === '') {
          callback(new Error('请输入URL'))
        } else {
          callback();
        }
      }
      return {
        filterText: '',
        treeData: [],
        defaultProps: {
          children: 'children',
          label: 'name'
        },
        rolesPrivilsSeq: 0, // 角色权限记录的序列，只增不减，防止重复
        form: {
          pIdentify: "",
          identify: "",
          name: "",
          icon: "",
          menuType: "",
          uiType: "",
          remark: "",
          dashBoardId: '',
          dashBoardName: '',
          url: '',
          rolesPrivilsList: [
            // {
            //   roles: [],
            //   privils: []
            // }
          ]
        },
        
        rightId: null,
        dialogReviewVisible: false,
        dialogDashBoardVisible: false,
        dialogRoleVisible: false,
        toAdd: false,
        isSelectNodeLeaf: false,
        dashBoardTableData: [{
          id: 1,
          name: '仪表盘1'
        }, {
          id: 2,
          name: '仪表盘2'
        }, {
          id: 3,
          name: '仪表盘3'
        }, {
          id: 4,
          name: '仪表盘4'
        }, {
          id: 5,
          name: '仪表盘5'
        }, {
          id: 6,
          name: '仪表盘6'
        }, {
          id: 7,
          name: '仪表盘7'
        }],
        roleTableData: [],
        roleTotalCount: 0,
        roleCurrentPage: 1,
        rolePageSizes: [10, 20, 30, 40],
        rolePageSize: 10,
        selectDashBoard: null,
        selectRoles: [],
        authTableData: [],
        getRowKeys(row){
          return row["id"]
        },
        rules: {
          identify: [
            { required: true, message: '请输入菜单标识', trigger: 'blur' }
          ],
          name: [
            { required: true, message: '请输入菜单名称', trigger: 'blur' }
          ],
          uiType:  [{ validator: validateUiType, trigger: 'change' }],
          dashBoardId: [{ validator: validateDashBoardId, trigger: 'change' }],
          url: [{ validator: validateUrl, trigger: 'blur' }],
        },
        activeNames: ['1', '2', '3'],
        newAuthData: {
          rolesPrivilsSeq: 0,
          roles: [],
          privils: []
        }
      }

    },
    watch: {
      filterText(val) {
        this.$refs.tree.filter(val);
      },
    },
    computed: {
    },
    created() {
      this.rolesPrivilsSeq = this.form.rolesPrivilsList.length
      this.getData()
      this.getRoles()
    },
    methods: {
      getData() {
        menuService.queryMenuTree().then(res => {
          this.treeData = res.data
        })
      },
      getRoles() {
        roleService.queryRole({
          currentPage: this.roleCurrentPage,
          pageSize: this.rolePageSize
        }).then(res => {
          this.roleTableData = res.data.data
          this.roleTotalCount = res.data.total
        })
      },
      getMenuInfo(data, node) {
        this.toAdd = false
        this.isSelectNodeLeaf = node.isLeaf
        const identify = data.identify
        menuService.queryMenuInfo(identify).then(res => {
          this.form.identify = res.data.identify
          this.form.name = res.data.name
          this.form.icon = res.data.icon
          this.form.menuType = res.data.menuType
          this.form.uiType = res.data.uiType
          this.form.remark = res.data.remark
        })
      },
      filterNode(value, data) {
        if (!value) return true;
        return data.label.indexOf(value) !== -1;
      },
      newMenu(e, pIdentify) {
        e.cancelBubble = true
        this.toAdd = true
        this.form = {
          pIdentify: pIdentify,
          identify: "",
          name: "",
          icon: "",
          menuType: "",
          uiType: "",
          remark: ""
        }
      },
      saveMenu() {
        this.$refs.form.validate((valid) => {
          if (valid) {
            menuService.saveMenu(this.form).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: '保存成功',
                  type: 'success'
                });
              }
            })
          } else {
            return false;
          }
        });
      },
      saveMenuTree() {
        menuService.saveMenuTree(this.treeData).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
          } 
        })
      },
      checkChsIsSysType(nodeData, checkObj) {
        if(nodeData.menuType === '1') {
          checkObj.find = true
          return
        } else if (nodeData.children && nodeData.children.length > 0) {
            for (let ch of nodeData.children.values()) {
              this.checkChsIsSysType(ch, checkObj)
            }
        }
      },
      delMenu(e, id, node) {
        e.cancelBubble = true
        const checkObj = { find: false }
        this.checkChsIsSysType(node.data, checkObj)
        if(checkObj.find) {
          this.$message({
            message: '子节点含有“系统”节点，不可删除！',
            type: 'warning'
          });
          return
        }
        menuService.deleteMenu(id).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success',
              onClose: () => {
                this.getData();
              }
            });
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
      },
      toReviewURL() {
        if (!this.form.url) {
          this.$message({
            message: '请先输入URL再进行预览',
            type: 'warning'
          });
          return
        }
        this.dialogReviewVisible = true
      },
      dashBoardRowClick(row) {
        this.selectDashBoard = {
          id: row.id,
          name: row.name
        }
      },
      handleRolesSelect(val) {
        this.selectRoles = val
      },
      openDashBoard() {
        this.dialogDashBoardVisible=true
        this.selectDashBoard = null
        this.$refs.dashBoardTable.setCurrentRow()
      },
      openRole(row) {
        this.dialogRoleVisible=true
        this.selectRoles = []
        const roleIds = row.roles.map(item => item.id)
        const selectedRoles = this.roleTableData.filter(item => {
          return roleIds.includes(item.id)
        })
        selectedRoles && selectedRoles.forEach(item => {
          this.$refs.roleTable.toggleRowSelection(item, true)
        })
      },
      roleHandleSizeChange(val) {
        // 改变每页显示的条数
        this.rolePageSize = val;
        // 注意：在改变每页显示的条数时，要将页码显示到第一页
        this.roleCurrentPage = 1;
        this.getRoles()
      },
      // 显示第几页
      roleHandleCurrentChange(val) {
        // 改变默认的页数
        this.roleCurrentPage = val;
        this.getRoles()
      },
      confirmDashBoard() {
        if (this.selectDashBoard == null) {
          this.$message({
            message: '请选择仪表盘',
            type: 'warning'
          });
          return
        }
        this.form.dashBoardId = this.selectDashBoard.id
        this.form.dashBoardName = this.selectDashBoard.name
        this.dialogDashBoardVisible = false
        this.$refs.dashBoardTable.setCurrentRow()
      },
      confirmRole() {
        if (this.selectRoles == null || this.selectRoles.length === 0) {
          this.$message({
            message: '请选择角色',
            type: 'warning'
          });
          return
        }
        this.newAuthData.roles = this.selectRoles
        this.dialogRoleVisible = false
        this.$refs.roleTable.clearSelection()
      },
      createAuth() {
        this.newAuthData = {
          rolesPrivilsSeq: this.rolesPrivilsSeq++,
          roles: [],
          privils: ['running']
        }
        this.form.rolesPrivilsList.push(this.newAuthData)
      },
      rolesPrivilsRowClick(row) {
        this.newAuthData = row
      },
      handleCheckedAuthsChange(val) {
        this.newAuthData.privils = val
      },
      delRoleItem(roles, item) {
        for(const [i, v] of roles.entries()) {
          if(v.id === item.id) {
            roles.splice(i, 1)
            break
          }
        }
      },
      delRolesPrivils(row) {
        for(const [i,v] of this.form.rolesPrivilsList.entries()) {
          if (v.rolesPrivilsSeq === row.rolesPrivilsSeq) {
            this.form.rolesPrivilsList.splice(i, 1)
            break
          }
        }
      },
      renderContent(h, { node, data, store }) {
        return (
          <span class="custom-tree-node" on-mouseover={()=>{this.$set(data, 'is_show', true)}}  on-mouseout={()=>{this.$set(data, 'is_show', false)}}>
            <span>{node.label}</span>
            <span class="node-btns" style={{'visibility': data.is_show? 'visible': 'hidden'}}>
              <i class="btn-icon el-icon-circle-plus-outline" on-click={(e) => this.newMenu(e, data.identify)}></i>
              {/* <i class="btn-icon el-icon-edit" on-click={(e) => this.newMenu(e, data.identify)}></i> */}
              { data.menuType !== '1' && <i class="btn-icon el-icon-remove-outline" on-click={(e) => this.delMenu(e, data.identify, node)}></i> }
            </span>
          </span>
        );
      },

    },
  };