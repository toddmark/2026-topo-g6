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
        file: "",
        flag: "1",
        name: "",
        source: "",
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
      }
    }
  },
  created() {
  },
  //路由跳转的钩子函数！！！！！！！！！
  activated(){
  },

  methods: {
    editorInit: function () {
      require('brace/ext/language_tools') //language extension prerequsite...               
      require('brace/mode/xml')         
      require('brace/theme/chrome')
      require('brace/snippets/xml') //snippet
    },
    goback() {
      this.$router.go(-1)
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          reportTemplateService.addReportTemplate(this.form).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success',
                onClose: () => {
                  // this.$router.go(-1)
                  this.$toPage({name: 'reportTemplate'}, true)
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
  },
};