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
        id: -1,
        name: "",
        updatedBy: "",
        updatedTime: ""
      },

      tableDataBackToAccountGroup: {
        accountIdList: [],
        description: "",
        id: -1,
        name: "",
        roleIdList: []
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
        columns:[{ name: "name", label: "账户", width:20, type:"router", router: {name: "accountInfo", params: "id"} , sortable:false},
          { name: "mobile", label: "手机号", width:20 , sortable:false}, 
          { name: "userName", label: "人员", width:10, type:"router", router: {name: "personnelInfo", params: "id"} , sortable:false}, 
          { name: "status", label: "状态", width:10, type:'template'}, 
          { name: "flag", label: "标记", width:5, type:"enum", options:[{value:0, label: "系统"},{value:1, label: "自定义"}]}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:10}],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      pageAccountAll: [],
      dialogTableVisible: false,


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
      dialogTableVisible2: false,

    }
  },
  created() {
    this.getData();
  },
  activated() {
    this.getData()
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
      accountGroupService.queryAccountGroup(this.$route.params.id).then(res => {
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
      if (status == "正常") return "green-column";
      else return "red-column";
    },

//！！！！！！！！！！！！！！停在这里
    accountDel(row) {
      if (this.multipleSelectionSelected.length != 0) this.accountDelAll();
      else {
        let id = row["id"];
        this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
        this.totalCountAccount = this.totalCountAccount - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountAccount) / this.pageSizeAccount)
      let currentPage = this.currentPageAccount > totalPage ? totalPage : this.currentPageAccount
      this.currentPageAccount = currentPage < 1 ? 1 : currentPage
      this.$refs.multipleTableSelected.clearSelection()
    },
    //多选删除
    accountDelAll() {
      const length = this.multipleSelectionSelected.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionSelected[i].id;
        this.tableAccountSelected = this.tableAccountSelected.filter((item) => item.id != id);
        this.totalCountAccount = this.totalCountAccount - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountAccount) / this.pageSizeAccount)
      let currentPage = this.currentPageAccount > totalPage ? totalPage : this.currentPageAccount
      this.currentPageAccount = currentPage < 1 ? 1 : currentPage
      this.$refs.multipleTableSelected.clearSelection()
    },

    //暂时只有多选框选角色,这里是选角色然后提交给this.tableDataBackToAccount["roleIdList"]
    chooseAccountAll() {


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
      this.totalCountAccount = this.tableAccountSelected.length;
      this.dialogTableVisible = false
      this.$refs.multipleTableAll.clearSelection()
    },




    //删除全部和删除单个分开
    roleDel(row) {
      if (this.multipleSelectionSelected2.length != 0) this.roleDelAll();
      else {
        let id = row["id"];
        this.tableRoleSelected = this.tableRoleSelected.filter((item) => item.id != id);
        this.totalCountRole = this.totalCountRole - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      //let totalPage = Math.ceil((this.totalCountRole) / this.pageSizeRole)   
      //let currentPage = this.currentPageRole > totalPage ? totalPage : this.currentPageRole 
      //this.currentPageRole = currentPage < 1 ? 1 : currentPage
      this.$refs.multipleTableSelected2.clearSelection()
    },
    //多选删除
    roleDelAll() {
      const length = this.multipleSelectionSelected2.length;
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionSelected2[i].id;
        this.tableRoleSelected = this.tableRoleSelected.filter((item) => item.id != id);
        this.totalCountRole = this.totalCountRole - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      this.$refs.multipleTableSelected2.clearSelection()
    },
    chooseRoleAll() {
      let selected = []
      //选择的id有什么
      for (let i = 0; i < this.multipleSelectionAll2.length; i++)
        selected.push(this.multipleSelectionAll2[i].id)
      for (let i = 0; i < this.tableRoleSelected.length; i++)
        if (selected.indexOf(this.tableRoleSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.tableRoleSelected[i].id), 1)
      for (let i = 0; i < this.multipleSelectionAll2.length; i++)
        if (selected.indexOf(this.multipleSelectionAll2[i].id) != -1)
          this.tableRoleSelected.push(this.multipleSelectionAll2[i])
      //给pagination用的
      this.totalCountRole = this.tableRoleSelected.length;
      this.dialogTableVisible2 = false
      this.$refs.multipleTableAll2.clearSelection()
    },

    //保存账号信息并跳转Account界面并传数据过去
    saveAccountGroup() {
      this.tableDataBackToAccountGroup["name"] = this.form.accountGroup;
      this.tableDataBackToAccountGroup["description"] = this.form.description;
      var time = new Date();
      this.tableDataBackToAccountGroup["updatedTime"] = this.$moment(time).format(
        "YYYY-MM-DD HH:mm:ss"
      );
      //edit的id就是原始的id
      this.tableDataBackToAccountGroup["id"] = parseInt(this.$route.params.id)
      //修改tableDataAccountGroup中的accountId
      this.tableDataBackToAccountGroup["accountIdList"] = []
      for (let i = 0; i < this.tableAccountSelected.length; i++) {
        this.tableDataBackToAccountGroup["accountIdList"].push(this.tableAccountSelected[i].id)
      }

      //修改tableDataAccountGroup中的roleId
      this.tableDataBackToAccountGroup["roleIdList"] = []
      for (let i = 0; i < this.tableRoleSelected.length; i++) {
        this.tableDataBackToAccountGroup["roleIdList"].push(this.tableRoleSelected[i].id)
      }


      //判断为空
      if (
        this.tableDataBackToAccountGroup["name"] == "" ||
        (this.tableDataBackToAccountGroup["accountIdList"].length == 0 && this.tableDataBackToAccountGroup["roleIdList"].length == 0)
      ) {
        this.$alert('您的输入有为空的部分，请继续输入', '输入为空', {
          confirmButtonText: '确定',
          callback: action => {
            this.$message({
              type: 'info',
              message: `action: ${action}`
            });
          }
        });
        return false;
      }


      //判断是否重复要传入后台
      accountGroupService.editAccountGroup(this.tableDataBackToAccountGroup).then(res => {
        if (res.status === 200) {
          this.$message({
            message: '编辑成功,还要判断是否重复',
            type: 'success'
          });
        } else {
          this.$message({
            message: '编辑失败:' + res.message,
            type: 'error'
          });
        }
      })

      return this.$toPage({
        name: "accountGroup",
      }, true);

    },






  },
};