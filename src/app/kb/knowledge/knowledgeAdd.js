
import personService from "@/api/systemSetting/person/personService.js";
import accountService from "@/api/systemSetting/account/accountService.js";
import kbKnowledgeTree from '@/app/components/orgTree'
import imgSetting from '@/app/components/imgSetting'
import Tinymce from "@/components/element-admin/Tinymce";

export default {
  name: 'knowledgeAdd',
  components: {
    kbKnowledgeTree,
    imgSetting,
    Tinymce,
  },

  data() {
    const validateIdCard = (rule, value, callback) => {
      if (value === null || value === '') {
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
      tinymceLoading: false,
      flagOptions: [
        {
          label: "系统",
          value: "0"
        },
        {
          label: "自定义",
          value: "1"
        }
      ],
      form: {
        name: '',
        flag: '1',
        accountId: null,
        accountName: '',
        avatar: '',
        gender: '1',
        departmentId: null,
        idCard: null,
        address: '',
        residence: '',
      },
      rules: {
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ],
        idCard: [
          { validator: validateIdCard, trigger: 'blur' }
        ],
        departmentId: [
          { required: true, message: '请选择部门', trigger: 'blur' }
        ],
      },
      accountItems: null,
      tempDepartmentId: null,

      selectedAccount: null,
      page: [],
      initialData: null
    }
  },
  created() {
    this.form.departmentId = this.$route.params.departmentId != null && this.$route.params.departmentId >= 0 ? parseInt(this.$route.params.departmentId) : null
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },
  methods: {
    changeStatusColor(status) {
      if (status == "1") return "green-column";
      else return "red-column";
    },
    goback() {
      if (JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'knowledge'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'knowledge'
        }, true)
      }
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          this.$refs.imgSetting.confirm();
          personService.savePerson(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.$toPage({
                name: 'knowledgeEdit',
                params: {
                  id: res.data
                }
              }, true)
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
    getOrgS(data) {
      this.tempDepartmentId = data.id
    },
    closeAccount(e) {
      this.form.accountId = null
      this.form.accountName = null
      this.accountItems = null
    },
    onFocus(event) {
      this.$emit("focus", event);
    },
    onBlur(event) {
      this.$emit("blur", event);
    }
  },
};