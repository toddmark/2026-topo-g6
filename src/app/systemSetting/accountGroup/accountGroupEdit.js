import accountGroupService from "@/api/systemSetting/accountGroup/accountGroupService";
import accountService from "@/api/systemSetting/account/accountService";
import roleService from "@/api/systemSetting/role/roleService";
export default {
  name: 'accountGroupEdit',
  data() {
    return {
      form: {
        createdBy: "",
        createdTime: "",
        description: "",
        flag: "",
        id: null,
        name: "",
        updatedBy: "",
        updatedTime: ""
      },

      tableDataBackToAccountGroup: {
        accountIdList: null,
        description: null,
        id: null,
        name: null,
        flag: null,
        roleIdList: null
      },
      
      activeName1: ['1', '2'],
      rules: { name: [{ required: true }] },


      //账户selected表      
      currentPageAccount: 1,
      totalCountAccount: 0,
      pageSizesAccount: [10, 20, 30, 40],
      pageSizeAccount: 10,
      tableAccountSelected: [],
      multipleSelectionAccountSelected: [],
      tableConfigAccountSelected: {
        selectMode: "multi",
        columns:[{ name: "name", label: "账户", width:20, type:"router", router: {name: "accountInfo", params: "id"} , sortable:false},
          { name: "mobile", label: "手机号", width:20 , sortable:false}, 
          { name: "userName", label: "人员", width:10, type:"router", router: {name: "personnelInfo", params: "id"} , sortable:false}, 
          { name: "status", label: "状态", width:10, type:'template'}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        operation:{
          actions: [{name:"delete", label: "删除", icon: "account-del", act: this.accountDel}],
          width: 100
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },

      //账户all表
      multipleSelectionAccountAll: [],
      tableConfigAccountAll: {
        selectMode: "multi",
        columns:[{ name: "name", label: "账户",search: false, width:20, type:"router", router: {name: "accountInfo", params: "id"} , sortable:false},
          { name: "mobile", label: "手机号", width:20 , sortable:false}, 
          { name: "userName", label: "人员",search: false, width:10, type:"router", router: {name: "personnelInfo", params: "id"} , sortable:false}, 
          { name: "status", label: "状态", width:10, type:'template'}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      pageAccountAll: [],
      dialogAccountVisible: false,


      //角色selected表
      tableRoleSelected: [],
      currentPageRole: 1,
      totalCountRole: 0,
      pageSizesRole: [2, 4, 6, 10],
      pageSizeRole: 10,
      tableRoleSelected: [],
      multipleSelectionRoleSelected: [],
      tableConfigRoleSelected: {
        selectMode: "multi",
        columns:[{ name: "label", label: "角色", width:20, type:"router", router: {name: "roleInfo", params: "id"} , sortable:false},
          { name: "description", label: "描述", width:20 , sortable:false}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        operation:{
          actions: [{name:"delete", label: "删除", icon: "account-del", act: this.roleDel}],
          width: 100
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },

      //角色all表
      multipleSelectionRoleAll: [],
      tableConfigRoleAll: {
        selectMode: "multi",
        columns:[{ name: "label", label: "角色", width:20, type:"router", router: {name: "roleInfo", params: "id"} , sortable:false},
          { name: "description", label: "描述", width:20 , sortable:false}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      pageRoleAll: [],
      dialogRoleVisible: false,

    }
  },
  created() {
    //会查两遍getdata，但是还是需要！！！！！
    this.getData()
  },
  activated() {
    this.getData()
    this.$refs.tableAccountAll.reloadData();
    this.$refs.tableRoleAll.reloadData();
  },
  methods: {

    loadPageAccountAll(config){
      accountService.queryAccount(config).then(res => {
        if(res.status == 200){
          this.pageAccountAll = res.data.rows
          this.tableConfigAccountAll.total = res.data.total;
        }else{
          this.$message.error(res.message);
        }
      })
    }, 

    loadPageRoleAll(config){
      roleService.queryRole(config).then(res => {
        if(res.status == 200){
          this.pageRoleAll = res.data.rows
          this.tableConfigRoleAll.total = res.data.total;
        }else{
          this.$message.error(res.message);
        }
      })
    }, 

    loadPageAccountSelected() {
      accountGroupService.getAccountsByGroupId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: res.message,
            type: 'success',
          });        
        if(res.data == null)
          return false
          this.tableAccountSelected = []
        for(let i=0;i<res.data.length;i++)
          this.tableAccountSelected.push(res.data[i])
        this.totalCountAccount = this.tableAccountSelected.length
        }else {
          this.$message.error(res.message);
        }
      })
    },

    loadPageRoleSelected() {
      accountGroupService.getRolesByGroupId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: res.message,
            type: 'success',
          });        
        if(res.data == null)
          return false
          this.tableRoleSelected = []
        for(let i=0;i<res.data.length;i++)
          this.tableRoleSelected.push(res.data[i])
        this.totalCountRole = this.tableRoleSelected.length
        }else {
          this.$message.error(res.message);
        }
      })
    },

    getData() {
      accountGroupService.queryAccountGroupById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: res.message,
            type: 'success',
          });
          this.form = res.data ? res.data : {}
        }else {
          this.$message.error(res.message);
        }
      })
      this.loadPageAccountSelected()
      this.loadPageRoleSelected()
    },


    accountGroupBack() {
      return this.$toPage("accountGroup");
    },
    accountGroupAdd() {
      return this.$toPage("accountGroupAdd");
    },
    accountInfo(row) {
      //console.log("进入accountInfo")
      return this.$toPage({
        name: "accountInfo",
        params: {
          id: row["id"],
        },
      })
    },
    roleInfo(row) {
      //console.log("进入roleInfo")
      return this.$toPage({
        name: "roleInfo",
        params: {
          id: row["id"],
        },
      })
    },
    personnelInfo(row) {
      const id = row["userId"]
      return this.$toPage({
        name: "personDetail",
        params: {
          id
        }
      })
    },



    handleSizeChangeAccountSelected(val) {
      this.pageSizeAccount = val;
      this.currentPageAccount = 1;
    },
    handleCurrentChangeAccountSelected(val) {
      this.currentPageAccount = val;
    },

    handleSizeChangeRoleSelected(val) {
      this.pageSizeRole = val;
      this.currentPageRole = 1;
    },
    handleCurrentChangeRoleSelected(val) {
      this.currentPageRole = val;
    },

    changeStatusColor(status) {
      if (status == "0") return "green-column";
      else return "red-column";
    },


    accountDel(row) {

      let id = row["id"];
      this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
      this.totalCountAccount = this.totalCountAccount - 1;
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountAccount) / this.pageSizeAccount)
      let currentPage = this.currentPageAccount > totalPage ? totalPage : this.currentPageAccount
      this.currentPageAccount = currentPage < 1 ? 1 : currentPage
    },
    //多选删除
    accountDelAll() {
      this.multipleSelectionAccountSelected = []
      let selectionSelected = this.$refs.tableAccountSelected.getSelection()
      this.multipleSelectionAccountSelected = selectionSelected

      const length = this.multipleSelectionAccountSelected.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionAccountSelected[i].id;
        this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
        this.totalCountAccount = this.totalCountAccount - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountAccount) / this.pageSizeAccount)
      let currentPage = this.currentPageAccount > totalPage ? totalPage : this.currentPageAccount
      this.currentPageAccount = currentPage < 1 ? 1 : currentPage
    },

    //删除全部和删除单个分开
    roleDel(row) {

      let id = row["id"];
      this.tableRoleSelected = this.tableRoleSelected.filter((item) => item.id != id);
      this.totalCountRole = this.totalCountRole - 1;
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountRole) / this.pageSizeRole)   
      let currentPage = this.currentPageRole > totalPage ? totalPage : this.currentPageRole 
      this.currentPageRole = currentPage < 1 ? 1 : currentPage
    },
    //多选删除
    roleDelAll() {
      this.multipleSelectionRoleSelected = []
      let selectionSelected = this.$refs.tableRoleSelected.getSelection()
      this.multipleSelectionRoleSelected = selectionSelected

      const length = this.multipleSelectionRoleSelected.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionRoleSelected[i].id;
        this.tableRoleSelected = this.tableRoleSelected.filter((item) => item.id != id);
        this.totalCountRole = this.totalCountRole - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountRole) / this.pageSizeRole)   
      let currentPage = this.currentPageRole > totalPage ? totalPage : this.currentPageRole 
      this.currentPageRole = currentPage < 1 ? 1 : currentPage
    },
    //暂时只有多选框选角色,这里是选角色然后提交给this.tableDataBackToAccount["roleIdList"]
    chooseAccountAll() {

      this.multipleSelectionAccountAll = []
      let selectionAll = this.$refs.tableAccountAll.getSelection()
      this.multipleSelectionAccountAll = selectionAll
      let selected = []
      //选择的id有什么
      for (let i = 0; i < this.multipleSelectionAccountAll.length; i++)
        selected.push(this.multipleSelectionAccountAll[i].id)
      //删除tableDataAccountSelected已有的id
      for (let i = 0; i < this.tableAccountSelected.length; i++)
        if (selected.indexOf(this.tableAccountSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.tableAccountSelected[i].id), 1)
      //赋予tableDataAccountSelected值
      for (let i = 0; i < this.multipleSelectionAccountAll.length; i++)
        if (selected.indexOf(this.multipleSelectionAccountAll[i].id) != -1)
          this.tableAccountSelected.push(this.multipleSelectionAccountAll[i])
      //给pagination用的
      this.totalCountAccount = this.tableAccountSelected.length;
      this.dialogAccountVisible = false
    },

    chooseRoleAll() {
      this.multipleSelectionRoleAll = []
      let selectionAll = this.$refs.tableRoleAll.getSelection()
      this.multipleSelectionRoleAll = selectionAll
      let selected = []
      //选择的id有什么
      for (let i = 0; i < this.multipleSelectionRoleAll.length; i++)
        selected.push(this.multipleSelectionRoleAll[i].id)
      for (let i = 0; i < this.tableRoleSelected.length; i++)
        if (selected.indexOf(this.tableRoleSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.tableRoleSelected[i].id), 1)
      for (let i = 0; i < this.multipleSelectionRoleAll.length; i++)
        if (selected.indexOf(this.multipleSelectionRoleAll[i].id) != -1)
          this.tableRoleSelected.push(this.multipleSelectionRoleAll[i])
      //给pagination用的
      this.totalCountRole = this.tableRoleSelected.length;
      this.dialogRoleVisible = false
    },

    //保存账号信息并跳转Account界面并传数据过去
    saveAccountGroup() {
      
      this.tableDataBackToAccountGroup["id"] = parseInt(this.$route.params.id)
      this.tableDataBackToAccountGroup["name"] = this.form.name;
      this.tableDataBackToAccountGroup["flag"] = this.form.flag;
      this.tableDataBackToAccountGroup["description"] = this.form.description;

      this.tableDataBackToAccountGroup["accountIdList"] = []
      for (let i = 0; i < this.tableAccountSelected.length; i++) {
        this.tableDataBackToAccountGroup["accountIdList"].push(this.tableAccountSelected[i].id)
      }
      this.tableDataBackToAccountGroup["roleIdList"] = []
      for (let i = 0; i < this.tableRoleSelected.length; i++) {
        this.tableDataBackToAccountGroup["roleIdList"].push(this.tableRoleSelected[i].id)
      }

      if (this.tableDataBackToAccountGroup["name"] == "") {
        this.$message({
          message: '账户组名称漏填',
          type: 'warning'
        })
        return false;
      }
      if(this.tableDataBackToAccountGroup["accountIdList"].length == 0 
      && this.tableDataBackToAccountGroup["roleIdList"].length == 0) {
        this.$message({
          message: '角色和账户至少选择一项填写',
          type: 'warning'
        })
        return false;
      }
      //判断是否重复要传入后台
      accountGroupService.editAccountGroup(this.tableDataBackToAccountGroup).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '编辑成功,还要判断是否重复',
            type: 'success',
            onClose: () => {
              this.$toPage({name: "accountGroup",}, true);
            }
          })
        } else {
          this.$message.error(res.message)
        }
      })
    },

  },
};