import communicationService from '@/api/systemSetting/communication/communicationService.js';
import { getArray } from '@/utils';

export default {
    name: "communication",
    components: {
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
        currId: null,
        dialogTestVisible: false,
        baseRules: {
          name: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
        },
        rules: {
            
        },
        testRules: {
          receiver: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          content: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
        }
      }

    },
    computed: {
      ifDesktop() {
        return this.form?.code === "websocket";
      },
    },
    created() {
      this.getList();
    },
    methods: {
      getList() {
        communicationService.queryCommunicationList().then(res => {
          if(res.status == 200) {
            this.communicationList = res.data
            this.currId = this.communicationList[0].id
            this.getData(this.currId)
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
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
                { required: true, message: '不能为空', trigger: 'blur' }
              ]
            }

            if (item.type === "email") {
              const rules = getArray(this.rules['property.'+index+'.value']);
              rules.push({ type: 'email', message: `${item.label}为邮箱地址`, trigger: ['blur'] });
              this.rules['property.'+index+'.value'] = rules;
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
                // this.$message({
                //   message: '保存失败：'+res.message,
                //   type: 'error'
                // });
                this.$errorTip('保存失败：'+res.message);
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
              if(res.status === 200 && res.data) {
                this.$message({
                  message: '发送成功',
                  type: 'success'
                });
                this.dialogTestVisible = false
              } else {
                // res.data 是发送成功/失败的标识，status只是代表请求成功
                const message = res.status === 200 && !res.data ? "发送失败" : `发送失败：${res.message}`
                // this.$message({
                //   message,
                //   type: 'error'
                // });
                this.$errorTip(message);
              }
            })
          } else {
            return false;
          }
        });
      },
      comClick(item, e) {
        this.currId = item.id
        this.$refs.form.clearValidate()
        this.getData(this.currId)
      },
      openDashBoard() {
        this.dialogDashBoardVisible=true
        this.selectDashBoard = null
        this.$refs.dashBoardTable.setCurrentRow()
      },
      handleAuditionClick() {
        this.$refs.auditionAudio.play();
      },
    },
  };