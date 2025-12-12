import communicationService from '@/api/systemSetting/communication/communicationService.js';
import { getArray } from '@/utils/index';

export default {
    name: "communication",
    components: {
    },
    data(){
      return {
        form: {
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
        commonTestRules: {
          title: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          receiver: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          content: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
        },
        dingTestRules: {
          receiver: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          content: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          title: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
        },
        isTesting: false, // 是否正在测试中
        showPwd:false,
        mode: 'review',
      }

    },
    computed: {
      ifDesktop() {
        return this.form?.code === "websocket";
      },
      ifWeChatBot() {
        return this.form?.code === "weChatBotKey";
      },
      ifDingTalk() {
        return this.form?.code === "dingTalk";
      },
      isShowAccountFormItem() {
        // 企业微信、钉钉不需要输入账户
        return !this.ifWeChatBot && !this.ifDingTalk;
      },
      testRules() {
        if (this.ifDingTalk) {
          return this.dingTestRules;
        } else {
          return this.commonTestRules;
        }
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
              .then(() => {
                this.$nextTick(() => {
                  this.$watchPropsChange(['form'] )
                })
              });
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      },
      getData(id, addRule=true) {
        return communicationService.queryCommunication(id).then(res => {
          this.form = res.data
          this.form.property = this.form.property? JSON.parse(this.form.property): []
          if(addRule) {
            this.rules = {...this.baseRules}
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
          }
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
                this.getData(this.form.id, false)
                  .then(() => {
                    this.$nextTick(() => {
                      this.unsave = false
                    })
                  })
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
      validateForm() {
        return new Promise((resolve) => this.$refs.form.validate(resolve));
      },
      async openTestCom() {
        const valid = await this.validateForm();
        if (!valid) return;

        this.dialogTestVisible = true
        this.testForm.receiver = ''
        this.testForm.title = ''
        this.testForm.content = ''
      },
      getWeChatBotData() {
        const { title, content, code } = this.testForm;
        const data = { title, content, code };
        const property = getArray(this.form.property);
        const targetKeyObj = property.find((item) => {
          return item.name === "key";
        });

        if (targetKeyObj) {
          data.receiver = targetKeyObj.value;
        }

        return data;
      },
      testCom() {
        this.$refs.testForm.validate((valid) => {
          if (valid) {
            let data = this.testForm;

            if (this.ifWeChatBot) {
              data = this.getWeChatBotData();
            }

            this.isTesting = true;

            communicationService.testCommunication(data).then(res => {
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
            }).finally(() => {
              this.isTesting = false;
            });
          } else {
            return false;
          }
        });
      },
      comClick(item, e) {
        const setCurrent = () => {
          this.currId = item.id
          this.$refs.form.clearValidate()
          this.getData(this.currId)
            .then(() => {
              this.$nextTick(() => {
                this.unsave = false
              })
            })
        };

        if(this.unsave) {
          this.$hiteConfirm('有数据未保存，要继续吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            setCurrent();
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        } else if (item.id !== this.currId) {
          setCurrent();
        }
      },
      editCom() {
        this.mode = 'edit'
      },
      exitEditing() {
        if (this.unsave) {
          this.$hiteConfirm('有数据未保存，要继续吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.getData(this.currId, false).then(() => {
              this.$refs.form.clearValidate()
              this.$nextTick(() => {
                this.mode = 'review'
                this.unsave = false
              })
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        } else {
          this.getData(this.currId, false).then(() => {
            this.$refs.form.clearValidate()
            this.$nextTick(() => {
              this.mode = 'review'
              this.unsave = false
            })
          })
        }
      },
      openDashBoard() {
        this.dialogDashBoardVisible=true
        this.selectDashBoard = null
        this.$refs.dashBoardTable.setCurrentRow()
      },
    },
  };
