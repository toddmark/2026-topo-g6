
import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService.js";
import iconService from "@/api/icon/iconService.js";
import OrgTree from '@/app/components/orgTree'
import imgSeleUpload from '@/app/components/imgSeleUpload'

export default {
  name: 'personEdit',
  components: {
    OrgTree,
    imgSeleUpload,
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
        refresh: {
          topics: "account_change"
        },
        columns: [
          { name: "name", label: "账户", width: 100 },
          { name: "status", label: "状态", width: 60, type: 'template', enum: "sso_account_status" },
          { name: "mobile", label: "手机号", width: 110 },
          { name: "flag", label: "标记", width: 70, type: "enum", enum: "system_flag" },
          { name: "updatedTime", label: "更新时间", type: Date, width: 130 }
        ],
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],
      initialData: null
    }
  },
  created() {
    this.id = this.$route.params.id
    this.getData()
    // this.getAccountData()
  },
  methods: {
    upfinish(code) {
      this.code = code
      this.form.avatar =  this.code
    },
    uploadImg() {
      this.$refs.fileInput.click()
    },
    deleteImg() {
      this.code = ''
      this.form.avatar = ''
      this.$refs.imgupload.resetUpload()
    },
    loadPage(config) {
      let filters = [];
      let staticFilter = {filters: [{column: "userId", comparison: "IS_N",condition: "OR"}, {
        column: "userId",
        comparison: "EQ",
        condition: "OR",
        params: this.id
      }], condition: "AND"};
      filters.push(staticFilter);
      if(config.filters != null && config.filters.length > 0){
        let filter = {filters: config.filters, condition: "AND"};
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
      if (status == "1") return "green-column";
      else return "red-column";
    },
    getData() {
      personService.getPersonById(this.id).then(res => {
        if(res.status === 200) {
          this.form = res.data? res.data: {}
          this.$nextTick(() => {
            this.initialData = JSON.stringify(this.form)
          })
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
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'person'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'person'
        }, true)
      }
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
                type: 'success'
              });
              // this.$toPage({name: 'person'}, true)
              this.getData()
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