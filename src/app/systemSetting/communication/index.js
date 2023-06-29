import LeftRightTemplate from '@/components/template/left-right-template';
import communicationService from '@/api/systemSetting/communication/communicationService.js';

export default {
    name: "communication",
    components: {
      LeftRightTemplate
    },
    data(){
      return {
        form: {
          id: '',
          code: "",
          description: "",
          id: 0,
          name: "",
          property: "",
          retries: 0,
          status: "",
          timeout: 0,
          traceId: ""
        },
        testForm: {
          receiver: '',
          title: '',
          content: '',
          code: ''
        },
        communicationList: [],
        dialogTestVisible: false,
        baseRules: {
          name: [
            { required: true, message: '请输入通道名称', trigger: 'blur' }
          ],
        },
        rules: {
            
        },
        activeNames: ['1', '2', '3', '4', '5'],
        testRules: {
          receiver: [
            { required: true, message: '请输入测试账号', trigger: 'blur' }
          ],
          content: [
            { required: true, message: '请输入发送内容', trigger: 'blur' }
          ],
        }
      }

    },
    computed: {
    },
    created() {
      this.getList();
    },
    methods: {
      getList() {
        communicationService.queryCommunicationList().then(res => {
          if(res.status == 200) {
            this.communicationList = res.data
            const id = this.communicationList[0].id
            this.getData(id).then(() => {
              this.$nextTick(() => {
                document.querySelectorAll('.com-list li').forEach(ele => {
                  const did = ele.dataset['did']
                  if(did == id) {
                    if(!ele.classList.contains('active')) {
                      ele.classList.add('active')
                    }
                  } else {
                    ele.classList.remove('active')
                  }
                })
              })
            })
          } else {
            this.$message.error(res.message);
          }
        })
      },
      getData(id) {   
        return communicationService.queryCommunication(id).then(res => {
          this.form = res.data
          this.rules = {...this.baseRules}
          this.form.property = this.form.property? JSON.parse(this.form.property): []
          this.form.property && this.form.property.length > 0 && this.form.property.forEach((item, index) => {
            if(item.required) {
              this.rules['property.'+index+'.value'] = [
                { required: true, message: '请输入' + item.label, trigger: 'blur' }
              ]
            }
          })
          this.testForm.code = this.form.code
        })
      },
      saveCom() {
        this.$refs.form.validate((valid) => {
          if (valid) {
            const subParam = JSON.parse(JSON.stringify(this.form))
            subParam.property = subParam.property && subParam.property.length > 0? JSON.stringify(subParam.property): ""
            communicationService.saveCommunication(subParam).then(res => {
              if(res.status === 200) {
                this.getData(this.form.id)
                this.$message({
                  message: '保存成功',
                  type: 'success'
                });
              } else {
                this.$message({
                  message: '保存失败：'+res.message,
                  type: 'error'
                });
              }
            })
          } else {
            return false;
          }
        });
      },
      openTestCom() {
        this.$refs.form.validate((valid) => {
          if (valid) {
            this.dialogTestVisible = true
            this.testForm.receiver = ''
            this.testForm.title = ''
            this.testForm.content = ''
          } else {
            return false;
          }
        });
      },
      testCom() {
        this.$refs.testForm.validate((valid) => {
          if (valid) {
            communicationService.testCommunication(this.testForm).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: '发送成功',
                  type: 'success'
                });
                this.dialogTestVisible = false
              } else {
                this.$message({
                  message: '发送失败：'+res.message,
                  type: 'error'
                });
              }
            })
          } else {
            return false;
          }
        });
      },
      comClick(item, e) {
        document.querySelectorAll('.com-list li').forEach(ele => {
          ele.classList.remove('active')
        })
        e.target.classList.add('active')
        this.$refs.form.clearValidate()
        this.form.id = item.id
        this.getData(this.form.id)
      },
      openDashBoard() {
        this.dialogDashBoardVisible=true
        this.selectDashBoard = null
        this.$refs.dashBoardTable.setCurrentRow()
      },

      startStop() {
        this.$refs.form.validate((valid) => {
          if (valid) {
            communicationService.startStopCommunication(this.form.id).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: this.form.status=='1'?'停用成功':'启用成功',
                  type: 'success'
                });
                this.getData(this.form.id)
              } else {
                this.$message({
                  message: this.form.status=='1'?'停用失败：':'启用失败：'+res.message,
                  type: 'error'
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