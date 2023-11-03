import visitKeyService from "@/api/monitor/visitKeyService";
import MibTree from '@/app/monitor/mib/components/mibTree.vue'
import mibService from "@/api/monitor/mibService.js";
import { randomName } from "@/utils";

export default {
    name: "mib",
    components: {
      MibTree
    },
    data(){
      return {
        form: {},
        mode: 'review',
        currId: null,
        currNodeId: null,
        currNode: null,
        currNodeType: null,
        rules: {
          category: [
            { required: true, message: '请选择厂商', trigger: 'change' }
          ],
        },
        dialogTestVisible: false,
        testForm: {
          oid: '',
          port: 161,
          ip: '',
          authType: 'visitKey',
          credentialId: null,
          version: null,
          handlerType: 1,
          readCommunity: null,
          writeCommunity: null,
          username: null,
          password: null,
          dataType: null,
          value: null,
          topic: null
        },
        testRules: {
          port: [
            { required: true, message: '请输入端口', trigger: 'blur' }
          ],
          ip: [
            { required: true, message: '请输入IP地址', trigger: 'blur' }
          ],
          credentialId:  [
            { required: true, message: '请选择访问凭据', trigger: 'change' }
          ],
          readCommunity: [
            { required: true, message: '请输入共同体名', trigger: 'blur' }
          ],
          writeCommunity: [
            { required: true, message: '请输入共同体名', trigger: 'blur' }
          ],
          username: [
            { required: true, message: '请输入用户名', trigger: 'blur' }
          ],
          value: [
            { required: true, message: '请输入值', trigger: 'blur' }
          ],
        },
        importForm: {
          manufacturer: "",
          fileName: "",
        },
        importRules: {
          manufacturer: [
            { required: true, message: '请选择厂商', trigger: 'change' }
          ],
          fileName: [
            { required: true, message: '请上传附件', trigger: 'change' }
          ],
        },
        manufacturerOptions: [],
        dialogImportVisible: false,
        dialogVisitKeyVisible: false,
        visitKeyTableConfig: {
          selectMode: "single",
          refresh: {
            topics: "monitor_credential"
          },
          columns: [
            { name: "name", label: "访问凭据标识", width: 100, type: "router", router: { name: "visitKeyDetail", params: "name" }  },
            { name: "protocol", label: "协议类型", type: "enum", enum: "monitor_credential_protocol", width: 100 },
            { name: "resourceClass", label: "资源类型", type: "meta", width: 120},
            { name: "description", label: "描述", width: 150, sortable: false },
            { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
            { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }
          ],
          sort: { column: 'updatedTime', order: 'desc' },
          stripe: false
        },
        visitKeyPage: [],
        visitKeyItems: {
          name: '',
          id: null
        },
        beChanged: false,
        listenTest: false, // 是否监听测试结果
        testResult: null, // 测试返回结果
        testResultTable: null, // 测试返回结果(表格)
        testResultTableConfig: {
          selectMode: false,
          columns: [],
          stripe: false
        }
      }

    },
    computed: {
      enumListHtml() {
        let html = ''
        if(this.form.enumList != null) {
          this.form.enumList.forEach((el, index) => {
            let entry = Object.entries(el)[0]
            html += entry[0] + '（' + entry[1] + '）'
            if(index < this.form.enumList.length -1) {
              html += '\n'
            }
          })
        }
        return html
      }
    },
    created() {
      this.init();
    },
    methods: {
      init() {
        const dictionaryManufacturer = this.$store.getters.dictionaryInfo.network_manufacturer
        this.manufacturerOptions.push({
          label: '公共MIB库',
          value: 'common'
        })
        dictionaryManufacturer.options.forEach(op => {
          this.manufacturerOptions.push({
            label: op.label,
            value: op.value
          })
        })
      },
      searchNodeData(datas, id) {
        for(let i = 0; i < datas.length; i++) {
          const data = datas[i]
          if(data.id === id) {
            return data
          }else if(data.children && data.children.length > 0) {
            const ret = this.searchNodeData(data.children, id)
            if(ret) {
              return ret
            }
          }
        }
      },
      getNodeInfo(data, node) {
        if(data.nodeId == this.currNodeId || data.nodeType == 'manufacturer') {
          return
        }
        this.currId = data.id
        this.currNodeId = data.nodeId
        this.currNode = node
        this.currNodeType = data.nodeType
        if(this.beChanged) {
          this.$confirm('有数据未保存，确认继续吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.getMibDetail(data.nodeType, data.id).then(() => {
              this.beChanged = false
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        } else {
          this.getMibDetail(data.nodeType, data.id)
        }
      },
      nodeDel(data, node) {
        // 判断右侧详情对应的节点，是否是删除的文件的子孙节点
        if(this.currNode != null) { 
          let isSon = false
          if(this.currNode.data.id == data.id) {
            isSon = true
          } else {
            let p =this.currNode.parent
            while(p != null && p.data != null) {
              if(p.data.id == data.id) {
                isSon = true
                break
              }
              p = p.parent
            }
          }
          if(isSon) { // 是子孙节点，则文件删除，右侧清空
            this.form = {}
            this.currId = null
            this.currNodeId = null
            this.currNode = null
            this.currNodeType = null
          }
        }
      },
      getMibDetail(nodeType, id) {
        if(nodeType == 'document') { // 文件节点
          return mibService.getMibFileDetail(id).then( res => {
            if(res.status == 200) {
              this.form = res.data
            } else {
              this.$message.error(res.message);
            }
          })
        } else { // 文件夹和叶子节点
          return mibService.getMibDetail(id).then( res => {
            if(res.status == 200) {
              this.form = res.data
              if(this.form.enumList != null && this.form.enumList != '') {
                this.form.enumList = JSON.parse(this.form.enumList)
              }
            } else {
              this.$message.error(res.message);
            }
          })
        }
      },
      downFile(id) {
        mibService.downloadMibFile(id)
      },
      openTest() {
        this.testForm = {
          oid: '',
          port: 161,
          ip: '',
          authType: 'visitKey',
          credentialId: null,
          version: null,
          handlerType: 1,
          readCommunity: null,
          writeCommunity: null,
          username: null,
          password: null,
          dataType: null,
          value: null,
          topic: null
        }
        this.testForm.oid = this.form.oid
        this.testResult = null
        this.testResultTable = null
        this.dialogTestVisible = true
      },
      test() {
        this.$refs.testForm.validate((valid) => {
          if (valid) {
            this.testForm.topic = 'mib-test' + randomName(12)
            mibService.mibTest(this.testForm).then(res => {
              if(res.status === 200) {
                this.listenTest = true
              } else {
                this.$message.error(res.message)
              }
            })
          } else {
            return false;
          }
        });
      },
      closeTestDialog() {
        this.dialogTestVisible = false
        this.testResult = null
        this.testResultTable = null
        this.listenTest = false
        this.testForm = {
          oid: '',
          port: 161,
          ip: '',
          authType: 'visitKey',
          credentialId: null,
          version: null,
          handlerType: 1,
          readCommunity: null,
          writeCommunity: null,
          username: null,
          password: null,
          dataType: null,
          value: null,
          topic: null
        }
      },
      receiveResult(data) {
        this.listenTest = false
        if(this.testForm.handlerType != 3) {
          this.testResult = data[this.testForm.topic].join('\n')
          this.testResultTable = null
        } else {
          this.testResultTable = data[this.testForm.topic]
          this.testResult = null
        }
      },
      authTypeChange(authType) {
        if(authType == 'visitKey') {
          this.testForm.version = null
          this.testForm.readCommunity = null
          this.testForm.writeCommunity = null
          this.testForm.username = null
          this.testForm.password = null
        } else if(authType == 'manual') {
          this.visitKeyItems = {
            name: '',
            id: null
          }
          this.testForm.credentialId = null
        }
      },
      versionChange(version) {
        if(version == 1 || version == 2) {
          this.testForm.username = null
          this.testForm.password = null
        } else if(version == 3) {
          this.testForm.readCommunity = null
          this.testForm.writeCommunity = null
        }
      },
      toEdit() {
        this.mode = 'edit'
        this.$refs.form.clearValidate()
      },
      toReview() {
        if(this.beChanged) {
          this.$confirm('有数据未保存，确认返回吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.getMibDetail(this.currNodeType, this.currId).then(() => {
              this.$refs.form.clearValidate()
              this.mode = 'review'
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        } else {
          this.$refs.form.clearValidate()
          this.mode = 'review'
        }
      },
      saveMib() {
        mibService.editMib({
          id: this.form.id,
          category: this.form.category
        }).then(res => {
          if (res.status === 200) {
            this.$message({
              message: "保存成功",
              type: 'success'
            });
            this.getMibDetail(this.currNodeType, this.currId).then(() => {
              this.beChanged = false
              this.mode = 'review'
            })
          } else {
            this.$message.error(res.message);
          }
        })
      },
      popConfirmAlarm() {
        this.importForm.manufacturer = ""
        this.importForm.fileName = ""
        this.dialogImportVisible = true;
      },
      uploadFile() {
        this.$refs.fileInput.click();
      },
      fileChange(e) {
        const file = e.target.files[0]
        if(file) {
          const mb = file.size / (1024 * 1024)
          if(mb > 5) {
            this.$message({
              message: '文件不能超过5M，请重新上传！',
              type: 'warning'
            });
            return
          }
          const pos = this.$refs.fileInput.value.lastIndexOf("\\")
          this.importForm.fileName = this.$refs.fileInput.value.substring(pos + 1)
        }
      },
      removeFile() {
        this.importForm.fileName = ""
      },
      confirmImport() {
        this.$refs.importForm.validate(async (valid) => {
          if (valid) {
            const formData = new FormData()
            formData.append('file', this.$refs.fileInput.files[0])
            
            mibService.uploadMibFile(formData, this.importForm.manufacturer).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: '上传成功',
                  type: 'success',
                });
                this.dialogImportVisible = false
              } else {
                this.$message.error(res.message);
              }
            })
            // alarmService.confirmAlarm(this.importForm).then(res => {
            //   if(res.status === 200) {
            //     this.$message({
            //       message: '确认成功',
            //       type: 'success',
            //     });
            //     this.getAlarm()
            //     this.dialogImportVisible = false
            //   } else {
            //     this.$message.error(res.message);
            //   }
            // })
          } else {
            return false;
          }
        });
      },
      closeVisitKey() {
        this.visitKeyItems = {
          name: '',
          id: null
        }
      },
      confirmVisitKey() {
        const selectedVisitKey = this.$refs.visitKeyTable.getSelection()
        if (selectedVisitKey == null) {
          this.$message({
            message: '请选择访问凭据',
            type: 'warning'
          });
          return
        }
        this.visitKeyItems = {
          name: selectedVisitKey.name,
          id: selectedVisitKey.id
        }
        this.testForm.credentialId = this.visitKeyItems.id
        this.dialogVisitKeyVisible = false
      },
      visitKeyLoadPage(config) {
        visitKeyService.queryVisitKey(config).then(res => {
          if (res.status == 200) {
            this.visitKeyPage = res.data.rows;
            this.visitKeyTableConfig.total = res.data.total;
          } else {
            this.$message.error(res.message);
          }
        })
      },
      categoryChange() {
        this.beChanged = true
      }
    },
  };