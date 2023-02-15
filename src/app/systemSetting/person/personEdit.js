
import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService.js";
import OrgTree from '@/app/components/orgTree'

export default {
  name: 'personEdit',
  components: {
    OrgTree
  },
  data() {
    const validateIdCard = (rule, value, callback) => {
      const reg = /(^[1-9]\d{5}(18|19|([23]\d))\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$)|(^[1-9]\d{5}\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}$)/
      if (value === '' || (value.length !== 15 && value.length !== 18)) {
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
      activeNames: ['1'],
      dialogAccountVisible: false,
      dialogDepartmentVisible: false,
      accountTableData: [],
      accountNO: null,
      tempDepartmentId: null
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
    getData() {
      personService.getPersonInfo(this.id).then(res => {
        if(res.status === 200) {
          this.form = res.data? res.data: {}
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getAccountData() {
      accountService.queryAccount({currentPage: this.accountCurrentPage, pageSize: this.accountPageSize}).then(res => {
        if(res.status === 200) {
          this.accountTableData = res.data.list
          this.accountTotalCount = res.data.total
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
      this.$refs.form.validate((valid) => {
        if (valid) {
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
      if (this.accountNO == null) {
        this.$message({
          message: '请选择账户',
          type: 'warning'
        });
        return
      }
      this.form.account = this.accountNO
      this.dialogAccountVisible = false
    },
  },
};