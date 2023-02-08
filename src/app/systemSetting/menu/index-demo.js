import LeftRightTemplate from '@/components/template/left-right-template';
import menuService from '@/api/systemSetting/menu/menuService.js';
import roleService from "@/api/systemSetting/role/roleService";
import { data } from 'vue2-ace-editor';

export default {
    name: 'menus',
    components: {
      LeftRightTemplate
    },
    data(){
      const validateType = (rule, value, callback) => {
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
        if (!this.isSelectNodeLeaf || this.form.type !== '仪表盘') {
          callback()
          return
        } 
        if (value === '') {
          callback(new Error('请选择仪表盘'))
        } else {
          callback();
        }
      }
      const validatePATH = (rule, value, callback) => {
        if (!this.isSelectNodeLeaf || this.form.type !== '外部页面') {
          callback()
          return
        } 
        if (value === '') {
          callback(new Error('请输入PATH'))
        } else {
          callback();
        }
      }
      return {
        filterText: '',
        treeData: [],
        treeDataCopy: [],
        defaultProps: {
          //label	指定节点标签为节点对象的某个属性值
          //children	指定子树为节点对象的某个属性值
          children: 'children',
          label: 'title'
        },
        rolesPrivilsSeq: 0, // 角色权限记录的序列，只增不减，防止重复
        form: {
          id: -1,
          name: "",
          title: "",
          type: "",
          icon: "",
          path: '',
          url: "",
          parameters: {},
          description: "",
          flag: "",
          children: [],
          //暂时不用仪表盘和权限
          // dashBoardId: '',
          // dashBoardName: '',
          // //权限信息的表格
          // rolesPrivilsList: []
        },
        idCount : -1,
        dialogAddVisible: false,
        formTree: {},
        findFatherRes: {},
        validateRepeatedRes: -1,
        isNameRepeated: false,
        tempData:{},
        

        rightId: null,
        dialogReviewVisible: false,
        dialogDashBoardVisible: false,
        dialogRoleVisible: false,
        toAdd: true,
        isSelectNodeLeaf: false,
        dashBoardTableData: [{
          id: 1,
          title: '仪表盘1'
        }, {
          id: 2,
          title: '仪表盘2'
        }, {
          id: 3,
          title: '仪表盘3'
        }, {
          id: 4,
          title: '仪表盘4'
        }, {
          id: 5,
          title: '仪表盘5'
        }, {
          id: 6,
          title: '仪表盘6'
        }, {
          id: 7,
          title: '仪表盘7'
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
          name: [
            { required: true, message: '请输入菜单标识', trigger: 'blur' }
          ],
          title: [
            { required: true, message: '请输入菜单名称', trigger: 'blur' }
          ],
          type:  [{ validator: validateType, trigger: 'change' }],
          dashBoardId: [{ validator: validateDashBoardId, trigger: 'change' }],
          path: [{ validator: validatePATH, trigger: 'blur' }],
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
      //this.rolesPrivilsSeq = this.form.rolesPrivilsList.length
      this.getData()
      //this.getRoles()
    },
    methods: {
      // @node-drop="nodeDrop"
      // @node-drag-end="nodeDragEnd"
      // @node-drag-enter="nodeDragEnter"
      // // 拖拽成功完成时触发的事件
      // nodeDrop(draggingNode, dropNode, dropType, ev) {
      // },
      // // 拖拽进入其他节点时触发的事件
      // nodeDragEnd(draggingNode, dropNode,event){
      // },
      // // 拖拽进入其他节点时触发的事件
      // nodeDragEnter(draggingNode, dropNode,event){
      //   // if(dropNode.data.children.length == 1){
      //   //   this.$alert('不能拖拽到叶子节点下', '不能拖拽到叶子节点下', {
      //   //     confirmButtonText: '确定',
      //   //     callback: action => {
      //   //       this.$message({
      //   //         type: 'info',
      //   //         message: `action: ${ action }`
      //   //       });
      //   //     }
      //   //   });
      //   //   //this.$refreshPage()
      //   // }
      // },
      allowDrop(draggingNode, dropNode){
        if(dropNode.type == "group" && dropNode.flag == 0)
          return false
        return true
      },




      //获取所有node的name并放到一个数组里
      getAllNodesId(node = [],arr=[]) {
        for(let item of node) {
            arr.push(item.name)
            let parentArr = []
            if(item.children) 
              parentArr.push(...item.children)
            if(parentArr && parentArr.length) 
              this.getAllNodesId(parentArr,arr)
          }
          return arr
      },
      //根据id将form与treedata中的节点绑定
      changeForm(node = []) {
        let key = this.$refs.tree.getCurrentKey()
        for(let item of node) {
          if(key == item.name){           
            this.form = item
            //console.log("找到一次")
            //console.log(this.form)
          }
          let parentArr = []
          if(item.children) 
            parentArr.push(...item.children)
          if(parentArr && parentArr.length) 
            this.changeForm(parentArr)
        }
      },
      //ok，获取菜单树并获取最大id
      getData() {
        //console.log("执行一次getdata")
        menuService.queryMenu().then(res => {
          this.treeData = res.data
          let arr = this.getAllNodesId(this.treeData)
          arr.sort();
          let max=arr[arr.length-1]+1;
          this.idCount = max      
          console.log(this.treeData)   
        }) 
      },

      //ok，获取单个菜单，点击按钮时的方法
      getMenuInfo(data, node) {
        if(this.form.title == '')
          this.form.title = this.form.name

        this.toAdd = false
        this.isSelectNodeLeaf = node.isLeaf
        this.changeForm(this.treeData)       
      },
      //搜索时用
      //ok，对树节点进行筛选时执行的方法，返回 true 表示这个节点可以显示，返回 false 则表示这个节点会被隐藏
      filterNode(value, data) {
        if (!value) return true;
        return data.title.indexOf(value) !== -1;
      },
      newMenu(e, data) {
        if(this.form.title == '')
          this.form.title = this.form.name
        this.dialogAddVisible = true
        this.form ={
          name: "",
          title: "",
          icon: "",
          flag: "1",
          type: "外部页面",
          description: "",
          path: "",
          url: "",
          parameters: {},
          children: []
        }
        e.cancelBubble = true
        this.toAdd = true
        this.tempData = data
        //this.idCount = this.idCount+1       
      },
      //获取所有node的id并放到一个数组里
      nameIsRepeated(node = []) {
        for(let item of node) {
            if(this.form.name == item.name)
              this.isNameRepeated = true
            let parentArr = []
            if(item.children) 
              parentArr.push(...item.children)
            if(parentArr && parentArr.length) 
              this.nameIsRepeated(parentArr)
          }
          return this.isNameRepeated
      },
      dialogAdd(){
        this.isNameRepeated = false
        //包括英文和下划线
        var numReg = /^[a-zA-Z_]+$/
        var numRe = new RegExp(numReg)
        if(this.form.name == '')
          this.$alert('要填必填项标识', '要填必填项标识', {
            confirmButtonText: '确定',
            callback: action => {
              this.$message({
                type: 'info',
                message: `action: ${ action }`
              });
            }
          });

        else if(this.form.name != '' && !numRe.test(this.form.name))
            this.$alert('标识必须为全英文或下划线', '标识必须为全英文或下划线', {
              confirmButtonText: '确定',
              callback: action => {
                this.$message({
                  type: 'info',
                  message: `action: ${ action }`
                });
              }
            });

        else if(this.nameIsRepeated(this.treeData)){
          this.isNameRepeated = false
          this.$alert('标识有重复', '标识有重复', {
            confirmButtonText: '确定',
            callback: action => {
              this.$message({
                type: 'info',
                message: `action: ${ action }`
              });
            }
          });      
        }
        else{
          if(this.form.title == '')
            this.form.title = this.form.name
          this.tempData.children.push(this.form)
          this.dialogAddVisible = false
        }

        // {
        //   if(data.children.length == 0){
        //     let strArr = data.url.split('/')
        //     let last = strArr[strArr.length-1]
        //     strArr.pop()
        //     strArr.push(data.name)
        //     strArr.push(last)
        //     this.form.url = strArr.join('/')
        //     data.url = ""
        //   }else{
        //     let strArr = data.children
        //   }
        //   this.dialogAddVisible = false
        // }

      },
      dialogDel(){
          //this.$refs.tree.remove(this.form.name)
          this.dialogAddVisible = false
          this.isSelectNodeLeaf = false
          this.toAdd = false
          this.form.type = ''
      },
      //下面删除节点的子函数,看看子节点的删除项有没有系统
      checkChsIsSysType(nodeData, checkObj) {
        if(nodeData.flag === '0') {
          checkObj.find = true
          return
        } else if (nodeData.children && nodeData.children.length > 0) {
            for (let ch of nodeData.children.values()) {
              this.checkChsIsSysType(ch, checkObj)
            }
        }
      },
      //右侧菜单树里的删除菜单
      delMenu(e, name, node, data) {
        if(this.form.title == '')
          this.form.title = this.form.name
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
        this.$refs.tree.remove(data)
      },
      //对树添加节点，删除节点的方法。。。。树节点的内容区的渲染 Function
      //!!!!!data.flag !== '0'要用枚举
      renderContent(h, { node, data, store }) {
        // if(this.form.name == '' && this.form.type != '' && this.toAdd == false)
        //   return false
        return (
          <span class="custom-tree-node" on-mouseover={()=>{this.$set(data, 'is_show', true)}}  on-mouseout={()=>{this.$set(data, 'is_show', false)}}>
            <span>{node.label}</span>
            <span class="node-btns" style={{'visibility': data.is_show? 'visible': 'hidden'}}>
              <i class="btn-icon el-icon-circle-plus-outline" on-click={(e) => this.newMenu(e, data)}></i>
              {/* <i class="btn-icon el-icon-edit" on-click={(e) => this.newMenu(e, data.name)}></i> */}
              { data.flag !== '0' && <i class="btn-icon el-icon-remove-outline" on-click={(e) => this.delMenu(e, data.name, node, data)}></i> }
            </span>
          </span>
        );
      },



      //wait,保存整体菜单前重新捋一遍url
      changeURL(node = []) {
        for(let item of node) {
          //思路:每个叶子节点
            item.url = '/'+item.name

            if(item.children.length == 0){

            }else{

            }
            let parentArr = []
            if(item.children) 
              parentArr.push(...item.url)
            if(parentArr && parentArr.length) 
              this.changeURL(parentArr)
          }
        return node
      },
      //关键词搜索的右边，保存菜单树
      saveMenuTree() {
        console.log("执行一次saveMenuTree")
        console.log(this.treeData)
        menuService.saveMenuTree(this.changeURL(this.treeData)).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
          } 
        })
        this.$refreshPage()
      },
      //wait,外部界面需要判断
      toReviewPATH() {
        if (!this.form.path) {
          this.$message({
            message: '请先输入PATH再进行预览',
            type: 'warning'
          });
          return
        }
        this.dialogReviewVisible = true
      },



































      //wait，获取分页角色
      getRoles() {
        roleService.queryRole({
          currentPage: this.roleCurrentPage,
          pageSize: this.rolePageSize
        }).then(res => {
          this.roleTableData = res.data.data
          this.roleTotalCount = res.data.total
        })
      },
      //wait,选择仪表盘的部分
      dashBoardRowClick(row) {
        this.selectDashBoard = {
          id: row.id,
          title: row.title
        }
      },
      //wait,选择角色的部分
      handleRolesSelect(val) {
        this.selectRoles = val
      },
      //wait,选择仪表盘的部分
      openDashBoard() {
        this.dialogDashBoardVisible=true
        this.selectDashBoard = null
        this.$refs.dashBoardTable.setCurrentRow()
      },
      //wait,选择角色的部分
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
      //wait,选择角色的部分
      roleHandleSizeChange(val) {
        // 改变每页显示的条数
        this.rolePageSize = val;
        // 注意：在改变每页显示的条数时，要将页码显示到第一页
        this.roleCurrentPage = 1;
        this.getRoles()
      },
      //wait,选择角色的部分显示第几页
      roleHandleCurrentChange(val) {
        // 改变默认的页数
        this.roleCurrentPage = val;
        this.getRoles()
      },
      //wait,选择仪表盘的部分
      confirmDashBoard() {
        if (this.selectDashBoard == null) {
          this.$message({
            message: '请选择仪表盘',
            type: 'warning'
          });
          return
        }
        this.form.dashBoardId = this.selectDashBoard.id
        this.form.dashBoardName = this.selectDashBoard.title
        this.dialogDashBoardVisible = false
        this.$refs.dashBoardTable.setCurrentRow()
      },
      //wait,选择角色的部分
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
      //新增权限按钮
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
      //删除某个权限下有哪些角色拥有这个权限
      delRolesPrivils(row) {
        for(const [i,v] of this.form.rolesPrivilsList.entries()) {
          if (v.rolesPrivilsSeq === row.rolesPrivilsSeq) {
            this.form.rolesPrivilsList.splice(i, 1)
            break
          }
        }
      },


    },
  };