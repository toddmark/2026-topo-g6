import roleService from "@/api/systemSetting/role/roleService";
import accountService from "@/api/systemSetting/account/accountService";
import personService from "@/api/systemSetting/person/personService";
export default {
  name: 'accountEdit',
  data() {
    return {
      form: {
        createdBy: "",
        createdTime: "",
        description: "",
        ding: "",
        email: "",
        flag: "",
        id: null,
        mobile: "",
        name: "",
        status: "",
        updatedBy: "",
        updatedTime: "",
        userId: null,
        userName: "",
        wechat: "",
        role: ""
      },


      //这个是当前accountName选择了什么role角色
      tableRoleSelected: [],

      //这里是存放编辑的数据并传回Account界面的

      tableDataBackToAccount:
      {
        description: null,
        ding: null,
        email: null,
        flag: null,
        id: null,
        mobile: null,
        name: null,
        roleIdList: null,
        status: null,
        userId: null,
        wechat: null
      },

      dialogQRCodeVisible: false,
      weiXin: false,
      dingDing: false,
      activeName1: ['1', '2'],
      rules: {
        name: [{ required: true, message: "账户名不能为空", trigger: "blur"  },
          // { min: 3, max: 5, message: '长度在 3 到 5 个字符', trigger: 'blur' }
        ],
        mobile: [
          { required: true, message: "手机号不能为空", trigger: "blur" },
          { min: 11, message: "手机号要为11位", trigger: "blur" },
          //{ type:'number',message: "手机号需为数字", trigger: "blur"}
        ],
        role: [
          { required: true, message: "角色不能为空", trigger: "blur"   }
        ]
      },
      userItems: null,

      currentPageSelected: 1,
      totalCountSelected: 0,
      pageSizesSelected: [2, 4, 8, 30],
      pageSizeSelected: 8,
      multipleSelectionSelected: [],
      tableConfigSelected: {
        selectMode: "multi",
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "account-del", isPermission: 'false', act: this.roleDel }],
          width: 100
        },
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },

      dialogRoleVisible: false,
      multipleSelectionAll: [],
      tableConfigAll: {
        selectMode: "multi",
        columns: [{ name: "label", label: "角色", width: 20, type: "router", router: { name: "roleInfo", params: "id" } },
        { name: "description", label: "描述", width: 20, sortable: false },
        { name: "flag", label: "标记", width: 5, type: "enum", options: [{ value: 0, label: "系统" }, { value: 1, label: "自定义" }] },
        { name: "updatedTime", label: "更新时间", type: Date, width: 10 }],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      pageAll: [],

      //会出一个接口显示不包含已选择的人员的表
      dialogPersonVisible: false,
      selectionPerson: null,
      tableConfigPerson: {
        selectMode: "single",
        columns: [
          { name: "name", label: "姓名", width: 120, type: "router", router: { name: "personDetail", params: "id" } },
          { name: "gender", label: "性别", type: "enum", enum: "system_sex", width: 100 },
          { name: "departmentId", label: "部门", type: 'orgnav', width: 100 },
          //{ name: "accountName", label: "账户", search: false, width: 120, type: "router", router: { name: "accountInfo", params: { paramKey: "id", key: "accountId" } } },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80 },
          { name: "updatedTime", label: "更新时间", type: Date, width: 100 }],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      pagePerson: [],


    }
  },
  created() {
    //会查两遍getdata，但是还是需要！！！！！
    this.getData()
  },
  deactivated() {
    this.dialogQRCodeVisible = false
    this.dialogRoleVisible = false
    this.dialogPersonVisible = false
  },
  activated() {
    this.getData()
    //this.$refs.tableAll.reloadData();
    //this.$refs.tablePerson.reloadData();
  },
  methods: {
    closePerson(e) {
      this.form.userId = null
      this.form.userName = null
      this.userItems = null
    },

    loadPagePerson(config) {
      let filters = [];
      let staticFilter = {filters: [{column: "accountId", comparison: "is_n",condition: "or"}, {
        column: "accountId",
        comparison: "eq",
        condition: "or",
        params: this.$route.params.id
      }], condition: "and"};
      filters.push(staticFilter);
      if(config.filters != null && config.filters.length > 0){
        let filter = {filters: config.filters, condition: "and"};
        filters.push(filter);
      }
      config.filters = filters;
      personService.queryPersonList(config).then(res => {
        if (res.status == 200) {
          this.pagePerson = res.data.rows
          this.tableConfigPerson.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },

    choosePerson() {
      this.selectionPerson = null
      this.selectionPerson = this.$refs.tablePerson.getSelection()
      if (this.selectionPerson == null) {
        this.form.userName = ''
        this.form.userId = ''
        this.dialogPersonVisible = false
      } else {
        this.form.userName = this.selectionPerson.name
        this.form.userId = this.selectionPerson.id
        this.userItems = {
          userId: this.form.userId,
          userName: this.form.userName
        }
        this.dialogPersonVisible = false
      }
    },

    loadPageAll(config) {
      roleService.queryRole(config).then(res => {
        if (res.status == 200) {
          this.pageAll = res.data.rows
          this.tableConfigAll.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },

    getData() {
      accountService.queryAccountById(this.$route.params.id).then(res => {
        if (res.status === 200) {
          // this.$message({
          //   message: "编辑账户获取信息成功",
          //   type: 'success',
          // });
          this.form = res.data ? res.data : {}
          if (this.form.userId == null) {
            this.userItems = null
          } else {
            this.userItems = {
              userId: this.form.userId,
              userName: this.form.userName
            }
          }
        } else {
          this.$message.error(res.message);
        }
      })
      this.loadPageSelected()
    },

    loadPageSelected() {
      accountService.getRolesByAccountId(this.$route.params.id).then(res => {
        if (res.status === 200) {
          // this.$message({
          //   message: "获取此账户有哪些role成功",
          //   type: 'success',
          // });
          if (res.data == null)
            return false
          this.tableRoleSelected = []
          for (let i = 0; i < res.data.length; i++)
            this.tableRoleSelected.push(res.data[i])
          this.totalCountSelected = this.tableRoleSelected.length

        } else {
          this.$message.error(res.message);
        }
      })
    },


    accountBack() {
      this.$router.go(-1)
    },
    accountAdd() {
      return this.$toPage("accountAdd");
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

    //删除全部和删除单个分开
    roleDel(row) {
      let id = row["id"];
      this.tableRoleSelected = this.tableRoleSelected.filter((item) => item.id != id);
      this.totalCountSelected = this.totalCountSelected - 1;
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },
    //多选删除
    roleDelAll() {
      this.multipleSelectionSelected = []
      let selectionSelected = this.$refs.tableSelected.getSelection()
      this.multipleSelectionSelected = selectionSelected

      const length = this.multipleSelectionSelected.length;
      //遍历multipleSelect获取id
      for (let i = 0; i < length; i++) {
        let id = this.multipleSelectionSelected[i].id;
        this.tableRoleSelected = this.tableRoleSelected.filter((item) => item.id != id);
        this.totalCountSelected = this.totalCountSelected - 1;
      }
      //加上这三行就可以解决了分页显示删除最后一页时，会显示空
      let totalPage = Math.ceil((this.totalCountSelected) / this.pageSizeSelected)
      let currentPage = this.currentPageSelected > totalPage ? totalPage : this.currentPageSelected
      this.currentPageSelected = currentPage < 1 ? 1 : currentPage
    },

    //保存账号信息并跳转Account界面并传数据过去
    //暂时就id不能变！！！！！！！！！！！！！！！！
    saveAccount() {
      //为了防止rules报错跳出来
      this.form.role="success"
      this.tableDataBackToAccount["name"] = this.form.name;
      this.tableDataBackToAccount["mobile"] = "" + this.form.mobile;
      this.tableDataBackToAccount["userId"] = this.form.userId;
      this.tableDataBackToAccount["ding"] = this.form.ding;
      this.tableDataBackToAccount["wechat"] = this.form.wechat;

      //edit的id就是原始的id
      this.tableDataBackToAccount["id"] = parseInt(this.$route.params.id)
      this.tableDataBackToAccount["email"] = this.form.email;
      this.tableDataBackToAccount["description"] = this.form.description;
      this.tableDataBackToAccount["status"] = this.form.status;
      this.tableDataBackToAccount["flag"] = this.form.flag;

      this.tableDataBackToAccount["roleIdList"] = []
      for (let i = 0; i < this.tableRoleSelected.length; i++) {
        this.tableDataBackToAccount["roleIdList"].push(this.tableRoleSelected[i].id)
      }

      //判断为空
      if (this.tableDataBackToAccount["roleIdList"].length == 0) {
        this.$message({
          message: '您未选择角色',
          type: 'warning'
        })
        return false;
      }
      if (this.tableDataBackToAccount["name"] == "") {
        this.$message({
          message: '您的账户名称为空',
          type: 'warning'
        })
        return false;
      }
      if (this.tableDataBackToAccount["mobile"] == "") {
        this.$message({
          message: '您的手机号为空',
          type: 'warning'
        })
        return false;
      }
      var numReg = /^[0-9]+$/
      var numRe = new RegExp(numReg)
      if (this.tableDataBackToAccount["mobile"].length != 11 || !numRe.test(this.tableDataBackToAccount["mobile"])) {
        this.$message({
          message: '您的手机号输入格式错误',
          type: 'warning'
        })
        return false;
      }


      //判断是否重复要传入后台
      this.$refs.form.validate((valid) => {
          accountService.editAccount(this.tableDataBackToAccount).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '编辑成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({ name: "account", }, true)
                }
              });
            } else {
              this.$message.error(res.message);
            }
          })
      })
    },

    chooseRoleAll() {
      this.multipleSelectionAll = []
      let selectionAll = this.$refs.tableAll.getSelection()
      this.multipleSelectionAll = selectionAll
      let selected = []
      //选择的id有什么
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        selected.push(this.multipleSelectionAll[i].id)
      //删除tableDataRoleSelected已有的id
      for (let i = 0; i < this.tableRoleSelected.length; i++)
        if (selected.indexOf(this.tableRoleSelected[i].id) != -1)
          selected.splice(selected.findIndex(v => v === this.tableRoleSelected[i].id), 1)
      //赋予tableDataRoleSelected值
      for (let i = 0; i < this.multipleSelectionAll.length; i++)
        if (selected.indexOf(this.multipleSelectionAll[i].id) != -1)
          this.tableRoleSelected.push(this.multipleSelectionAll[i])
      //给pagination用的
      this.totalCountSelected = this.tableRoleSelected.length;
      this.dialogRoleVisible = false
    },
  },
};