
import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService.js";
import iconService from "@/api/icon/iconService.js";
import OrgTree from '@/app/components/orgTree'

export default {
  name: 'personEdit',
  components: {
    OrgTree
  },
  data() {
    const validateIdCard = (rule, value, callback) => {
      if(value === null || value === '') {
        callback();
        return
      }
      const reg = /(^[1-9]\d{5}(18|19|([23]\d))\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$)|(^[1-9]\d{5}\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}$)/
      if ((value.length !== 15 && value.length !== 18)) {
        callback(new Error('身份证号为15位或18位'));
      } else if (!reg.test(value)) {
        callback(new Error('请输入正确的身份证号'));
      } else {
        callback();
      }
    }
    return {
      id: null,
      form: {
      },
      rules: {
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ],
        idCard: [
          { validator: validateIdCard, trigger: 'blur' }
        ],
      },
      code: '',
      accountItems: null,
      activeNames: ['1'],
      dialogAccountVisible: false,
      dialogDepartmentVisible: false,
      tempDepartmentId: null,
      selectedAccount: null,
      tableConfig: {
        selectMode: "single",
        columns: [
          { name: "name", label: "账户", width: 20 },
          { name: "status", label: "状态", width: 10, type: 'template' },
          { name: "mobile", label: "手机号", width: 20 },
          { name: "flag", label: "标记", width: 5, type: "enum", enum: "system_flag" },
          { name: "updatedTime", label: "更新时间", type: Date, width: 10 }
        ],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
    // this.getAccountData()
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },
  methods: {
    uploadImg() {
      this.$refs.fileInput.click()
    },
    deleteImg() {
      this.code = ''
      this.form.avatar = ''
    },
    fileChange(e) {
      const file = e.target.files[0]
      if(file) {
        const formData = new FormData()
        formData.append('file', file)
        iconService.upload(formData).then(res => {
          if (res.status == 200) {
            this.code = res.data
            this.form.avatar =  this.code
          } else {
            this.$message.error(res.message);
          }
        })
      }
    },
    loadPage(config) {
      let filters = [];
      let staticFilter = {filters: [{column: "userId", comparison: "is_n",condition: "or"}, {
        column: "userId",
        comparison: "eq",
        condition: "or",
        params: this.id
      }], condition: "and"};
      filters.push(staticFilter);
      if(config.filters != null && config.filters.length > 0){
        let filter = {filters: config.filters, condition: "and"};
        filters.push(filter);
      }
      config.filters = filters;
      accountService.queryAccount(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    changeStatusColor(status) {
      if (status == "0") return "green-column";
      else return "red-column";
    },
    getData() {
      personService.getPersonInfo(this.id).then(res => {
        if(res.status === 200) {
          this.form = res.data? res.data: {}
          if(this.form.accountId == null) {
            this.accountItems = null
          } else {
            this.accountItems = {
              accountId: this.form.accountId,
              accountName: this.form.accountName
            }
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    personAdd() {
      this.$toPage({
        name: 'personAdd'
      });
    },
    openDepartmentDialog() {
      this.dialogDepartmentVisible = true
    },
    getOrgS(data) {
      this.tempDepartmentId = data.id
    },
    confirmDepartment() {
      if (this.tempDepartmentId == null) {
        this.$message({
          message: '请选择部门',
          type: 'warning'
        });
        return
      }
      this.form.departmentId = this.tempDepartmentId
      this.dialogDepartmentVisible = false
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if(this.code) {
            await iconService.confirmUpload(this.code)
            this.form.avatar = this.code
          }
          personService.editPerson(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({name: 'person'}, true)
                }
              });
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
    confirmAccount() {
      this.selectedAccount = this.$refs.table.getSelection()
      if (this.selectedAccount == null) {
        this.$message({
          message: '请选择账户',
          type: 'warning'
        });
        return
      }
      this.form.accountId = this.selectedAccount.id
      this.form.accountName = this.selectedAccount.name
      this.accountItems = {
        accountId: this.form.accountId,
        accountName: this.form.accountName
      }
      this.dialogAccountVisible = false
    },
    closeAccount(e) {
      this.form.accountId = null
      this.form.accountName = null
      this.accountItems = null
    }
  },
};