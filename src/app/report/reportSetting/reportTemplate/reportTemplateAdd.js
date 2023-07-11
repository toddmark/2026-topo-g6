import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import Editor from 'vue2-ace-editor'

export default {
  name: 'reportTemplateAdd',
  components: {
    Editor
  },

  data() {
    return {
      id: null,
      form: {
        createdBy: "",
        createdTime: "",
        file: "",
        description: "",
        flag: "1",
        name: "",
        updatedBy: "",
        updatedTime: "",
        version: ""
      },
      rules: {
        name: [
          { required: true, message: '请输入模板名称', trigger: 'blur' }
        ],
        file: [
          { required: true, message: '请输入模板内容', trigger: 'blur' }
        ],
      },
      activeNames: ['1', '2'],
      editorOption: {
        enableBasicAutocompletion: true,
        enableSnippets: true,
        enableLiveAutocompletion: true,
        tabSize:6,
        fontSize:14,
        showPrintMargin:false
      },
      initialData: null
    }
  },
  mounted() {
    this.initialData = JSON.stringify(this.form)
  },
  methods: {
    editorInit: function () {
      require('brace/ext/language_tools') //language extension prerequsite...               
      require('brace/mode/xml')         
      require('brace/theme/chrome')
      require('brace/snippets/xml') //snippet
    },
    goback() {
      if(JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'reportTemplate'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'reportTemplate'
        }, true)
      }
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          reportTemplateService.addReportTemplate(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.$toPage({
                name: 'reportTemplateEdit',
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
  },
};