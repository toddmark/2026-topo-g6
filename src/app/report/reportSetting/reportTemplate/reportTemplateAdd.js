import reportTemplateService from '@/api/report/reportSetting/reportTemplateService.js';
import Editor from 'vue2-ace-editor'

export default {
  name: 'reportTemplateAdd',
  components: {
    Editor
  },
  //限制输入的手机号位数，使用自定义指令方法来实现
  directives: {
    //自定义指令的名字
    numberOnly: {
      bind: function (e) {
        e.handler = function () {
          e.value = e.value.replace(/\D+/, '')
        }
        e.addEventListener('input', e.handler)
      },
      unbind: function (e) {
        e.removeEventListener('input', e.handler)
      }
    }
  },

  data() {
    return {
      id: null,
      form: {
        createdBy: "",
        createdTime: "",
        data: "",
        description: "",
        file: "",
        flag: "2",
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
        data: [
          { required: true, message: '请输入模板内容', trigger: 'blur' }
        ],
      },
      activeNames: ['1'],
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
            }
          })
        } else {
          return false;
        }
      });
    },
  },
};