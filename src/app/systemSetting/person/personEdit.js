
import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService.js";
import OrgTree from '@/app/components/orgTree'
import imgSetting from '@/app/components/imgSetting'
import { debounce } from "lodash";

export default {
  name: 'personEdit',
  components: {
    OrgTree,
    imgSetting,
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
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        idCard: [
          { validator: validateIdCard, trigger: 'blur' }
        ],
        departmentId: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      accountItems: null,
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
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
    }
  },
  watch: {
    "form.name": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.id = this.$route.params.id
    this.getData().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form'] )
      })
    })
  },
  methods: {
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    changeStatusColor(status) {
      if (status == "1") return "green-column";
      else return "red-column";
    },
    getData() {
      return personService.getPersonById(this.id).then(res => {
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({
            to: {
              name: "person",
            },
            close: true,
          });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({
          to: {
            name: "person",
          },
          close: true,
        });
      }
    },
    personAdd() {
      this.$toPage({
        name: 'personAdd',
        params: {
          departmentId: this.form.departmentId
        }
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
          this.$refs.imgSetting.confirm();
          personService.editPerson(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              // this.$toPage({name: 'person'}, true)
              this.getData().then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              });
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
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
    clickAccount(data) {
      const { accountId: id } = data;

      this.$toPage({
        name: 'accountInfo',
        params: { id },
      }, false);
    },
    closeAccount(e) {
      this.form.accountId = null
      this.form.accountName = null
      this.accountItems = null
    }
  },
};
