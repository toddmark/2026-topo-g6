import credentialService from "@/api/monitor/credentialService";
import MibTree from '@/app/monitor/mib/components/mibTree.vue'
import SamplingSelect from "@/app/components/sampling-select/index.vue";
import mibService from "@/api/monitor/mibService.js";
import ToolExecutor from '@/api/operation/toolExecutor.js';
import OidSelect from '@/app/components/oid/select/index.vue'
import formDataService from "@/api/form/formDataService.js";
import formService from "@/api/form/formService";

export default {
    name: "mib",
    components: {
      MibTree,
      SamplingSelect,
      OidSelect
    },
    data(){
      return {
        form: {
          id: null,
          category: '',
          fileName: '',
          mibName: '',
          baseInfo: {},
          name: '',
          oid: '',
          composedType: '',
          baseType: '',
          status: '',
          access: '',
          smiType: '',
          size: '',
          model: '',
          enumList: null,
          description: ''
        },
        mode: 'review',
        currId: null,
        currNodeId: null,
        currNode: null,
        currNodeType: null,
        rules: {
          category: [
            { required: true, message: '不能为空', trigger: 'change' }
          ],
        },
        dialogTestVisible: false,
        testForm: {
          oid: '',
          port: 161,
          ipAddress: '',
          version: null,
          handlerType: 1,
          readCommunity: null,
          writeCommunity: null,
          snmpV3Param: {
            authPass: "",
            authType: 0,
            privPass: "",
            privType: 0,
            security: 2,
            userName: ""
          },
          snmpSetParam: {
            dataType: "",
            value: ""
          },
        },
        started: false,
        testRules: {
          port: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          ipAddress: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          readCommunity: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          writeCommunity: [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          'snmpV3Param.userName': [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
          'snmpSetParam.value': [
            { required: true, message: '不能为空', trigger: 'blur' }
          ],
        },
        importForm: {
          manufacturer: "",
          fileName: "",
          initTrapAlarmConfig: this.$$hiteConfig.mib.config.initTrapAlarmConfig
        },
        importRules: {
          manufacturer: [
            { required: true, message: '不能为空', trigger: 'change' }
          ],
          fileName: [
            { required: true, message: '不能为空', trigger: 'change' }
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
            { name: "name", label: "凭据标识", width: 100, type: "router", router: { name: "visitKeyDetail", params: "name" }  },
            { name: "protocol", label: "协议类型", type: "enum", enum: "monitor_credential_protocol", width: 100, search: false},
            { name: "resourceClass", label: "资源类型", type: "meta", width: 120},
            { name: "description", label: "描述", width: 150, sortable: false },
            { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
            { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }
          ],
          sort: { column: 'updatedTime', order: 'desc' },
        },
        visitKeyPage: [],
        visitKeyItems: null,
        originCategory: null,
        // listenTest: false, // 是否监听测试结果
        testResult: [], // 测试返回结果
        testResultTable: [], // 测试返回结果(表格)
        testResultTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: 400,
        },
        resource: {
          config: {},
          page: [],
        },
        resourceFormVisible: false,
        importMibLoading: false,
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
        this.toolExecutor = new ToolExecutor();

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
        if(data.nodeId == this.currNodeId || data.iconType == 'manufacturer') {
          return
        }
        this.currId = data.id
        this.currNodeId = data.nodeId
        this.currNode = node
        this.currNodeType = data.iconType
        // if(this.originCategory != null && this.originCategory != this.form.category) {
        if(this.unsave) {
          this.$hiteConfirm('有数据未保存，确认继续吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.getMibDetail(data.iconType, data.id).then(() => {
              this.$refs.form.clearValidate()
              this.mode = 'review'
              this.unsave = false
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })
          })
        } else {
          this.getMibDetail(data.iconType, data.id).then(() => {
            this.$refs.form.clearValidate()
            this.mode = 'review'
            this.unsave = false
          })
        }
      },
      nodeDel(data, node) {
        // 判断右侧详情对应的节点，是否是删除的文件的子孙节点
        // if(this.currNode != null) { 
        //   let isSon = false
        //   if(this.currNode.data.id == data.id) {
        //     isSon = true
        //   } else {
        //     let p =this.currNode.parent
        //     while(p != null && p.data != null) {
        //       if(p.data.id == data.id) {
        //         isSon = true
        //         break
        //       }
        //       p = p.parent
        //     }
        //   }
        //   if(isSon) { // 是子孙节点，则文件删除，右侧清空
        //     this.form = {
        //       id: null,
        //       category: '',
        //       fileName: '',
        //       mibName: '',
        //       baseInfo: {},
        //       name: '',
        //       oid: '',
        //       composedType: '',
        //       baseType: '',
        //       status: '',
        //       access: '',
        //       smiType: '',
        //       size: '',
        //       model: '',
        //       enumList: null,
        //       description: ''
        //     }
        //     this.currId = null
        //     this.currNodeId = null
        //     this.currNode = null
        //     this.currNodeType = null
        //     this.originCategory = null
        //   }
        // }
          this.form = {
            id: null,
            category: '',
            fileName: '',
            mibName: '',
            baseInfo: {},
            name: '',
            oid: '',
            composedType: '',
            baseType: '',
            status: '',
            access: '',
            smiType: '',
            size: '',
            model: '',
            enumList: null,
            description: ''
        }
        this.currId = null
        this.currNodeId = null
        this.currNode = null
        this.currNodeType = null
        this.originCategory = null
        this.$refs.mibTree.reload()
        this.$refs.form.clearValidate()
        this.mode = 'review'
        this.$nextTick(() => {
          this.unsave = false
        })
      },
      getMibDetail(iconType, id) {
        if(iconType == 'document') { // 文件节点
          return mibService.getMibFileDetail(id).then( res => {
            if(res.status == 200) {
              this.form = res.data
              if(this.form.baseInfo && this.form.baseInfo.requires != null) {
                this.form.baseInfo.requires = JSON.parse(this.form.baseInfo.requires)
              }
              this.originCategory = this.form.category
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        } else { // 文件夹和叶子节点
          return mibService.getMibDetail(id).then( res => {
            if(res.status == 200) {
              this.form = res.data
              this.originCategory = this.form.category
              if(this.form.enumList != null && this.form.enumList != '') {
                this.form.enumList = JSON.parse(this.form.enumList)
              }
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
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
          ipAddress: '',
          version: null,
          handlerType: 1,
          readCommunity: null,
          writeCommunity: null,
          snmpV3Param: {
            authPass: "",
            authType: 0,
            privPass: "",
            privType: 0,
            security: 2,
            userName: ""
          },
          snmpSetParam: {
            dataType: "",
            value: ""
          },
        }
        this.closeVisitKey()
        this.testForm.oid = this.form.oid
        this.testResult = []
        this.testResultTable = []
        this.dialogTestVisible = true
      },
      test() {
        this.$refs.testForm.validate((valid) => {
          if (valid) {
            // this.testForm.topic = 'mib-test' + randomName(12)
            // this.listenTest = true
            this.testResult = []
            this.testResultTable = []
            this.toolExecutor.connect({
              samplingId: this.testForm.appId,
              type: "snmp",
              onOpen: this.connected,
              onClose: this.disconnected,
              onMessage: this.onMsg,
            });
          } else {
            return false;
          }
        });
      },
      connected(){
        this.started = true;
        this.toolExecutor.send(this.testForm);
      },
      disconnected(e){
        this.started = false; 
      },
      onMsg(msg){
        this.receiveResult(msg);
      },      
      closeTestDialog() {
        this.toolExecutor.disconnect()
        this.dialogTestVisible = false
        this.started = false;
        this.testResult = []
        this.testResultTable = []
        // this.listenTest = false
        this.testForm = {
          oid: '',
          port: 161,
          ipAddress: '',
          version: null,
          handlerType: 1,
          readCommunity: null,
          writeCommunity: null,
          snmpV3Param: {
            authPass: "",
            authType: 0,
            privPass: "",
            privType: 0,
            security: 2,
            userName: ""
          },
          snmpSetParam: {
            dataType: "",
            value: ""
          },
        }
        this.closeVisitKey()
      },
      receiveResult(finalData) {
        let tableDataStr = null
        if(finalData.startsWith('table@')) {
          tableDataStr = finalData.substr(6)
          if(this.testResultTable == null) {
            this.testResultTable = []
          }
          if(tableDataStr != null && tableDataStr != '') {
            let tableData = JSON.parse(tableDataStr)
            this.testResultTable = tableData.objects? tableData.objects: []
            this.testResultTableConfig.columns = tableData.columns.map(col => ({
              name: col,
              label: col,
              width: 100,
            }))
          }
        } else {
          if(this.testResult == null) {
            this.testResult = []
          }
          this.testResult.push(finalData)
        }
      },
      handlerTypeChange() {
        this.testResult = []
        this.testResultTable = []
        // this.listenTest = false
      },
      manufacturerChange() {
        if(this.originCategory != this.form.category) {
          this.unsave = true     
        } else {
          this.unsave = false
        }
      },
      versionChange(version) {
        // if(version == 1 || version == 2) {
        //   this.testForm.snmpV3Param.userName = null
        //   this.testForm.snmpV3Param.security = null
        //   this.testForm.snmpV3Param.authType = null
        //   this.testForm.snmpV3Param.authPass = null
        //   this.testForm.snmpV3Param.privType = null
        //   this.testForm.snmpV3Param.privPass = null
        // } else if(version == 3) {
        //   this.testForm.readCommunity = null
        //   this.testForm.writeCommunity = null
        // }
      },
      securityChange(security) {

      },
      toEdit() {
        this.mode = 'edit'
        this.$refs.form.clearValidate()
      },
      toReview() {
        if(this.unsave) {
          this.$hiteConfirm('有数据未保存，确认返回吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.getMibDetail(this.currNodeType, this.currId).then(() => {
              this.$refs.form.clearValidate()
              this.mode = 'review'
              this.unsave = false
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
        if(this.originCategory != this.form.category) {
          this.$refs.form.validate(async (valid) => {
            if (valid) {
              mibService.editMib(
                this.form.id, this.form.category
              ).then(res => {
                if (res.status === 200) {
                  this.$message({
                    message: "保存成功",
                    type: 'success'
                  });
                  this.$refs.mibTree.reload()
                  this.form = {
                    id: null,
                    category: '',
                    fileName: '',
                    mibName: '',
                    baseInfo: {},
                    name: '',
                    oid: '',
                    composedType: '',
                    baseType: '',
                    status: '',
                    access: '',
                    smiType: '',
                    size: '',
                    model: '',
                    enumList: null,
                    description: ''
                  }
                  this.currId = null
                  this.currNodeId = null
                  this.currNode = null
                  this.currNodeType = null
                  this.originCategory = null
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                } else {
                  // this.$message.error(res.message);
                  this.$errorTip(res.message)
                }
              })
            } else {
              return false;
            }
          });
        } else {
          this.$nextTick(() => {
            this.unsave = false
          })
          this.$message({
            message: '厂商没有更改',
            type: 'warning'
          });
          return
        }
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
        this.$refs.fileInput.value = ''
      },
      confirmImport() {
        this.$refs.importForm.validate(async (valid) => {
          if (valid) {
            this.importMibLoading = true
            const formData = new FormData()
            formData.append('file', this.$refs.fileInput.files[0])
            
            mibService.uploadMibFile(formData, this.importForm.manufacturer, this.importForm.initTrapAlarmConfig).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: '上传成功',
                  type: 'success',
                });
                this.$refs.mibTree.reload()
                this.dialogImportVisible = false
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message)
              }
            }).finally(() => {
              this.importMibLoading = false
            })
          } else {
            return false;
          }
        });
      },
      closeVisitKey() {
        this.visitKeyItems = null
        this.testForm.version = null
        this.testForm.readCommunity = null
        this.testForm.writeCommunity = null
        this.testForm.snmpV3Param.userName = null
        this.testForm.snmpV3Param.security = null
        this.testForm.snmpV3Param.authType = null
        this.testForm.snmpV3Param.authPass = null
        this.testForm.snmpV3Param.privType = null
        this.testForm.snmpV3Param.privPass = null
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
        this.visitKeyItems = selectedVisitKey
        if(this.visitKeyItems.protocol == 'snmp') {
          this.testForm.version = 2
          this.testForm.port = this.visitKeyItems.parameters.port
          this.testForm.readCommunity = this.visitKeyItems.parameters.communityRead
          this.testForm.writeCommunity = this.visitKeyItems.parameters.communityWrite
        } else if(this.visitKeyItems.protocol == 'snmpv3') {
          this.testForm.version = 3
          this.testForm.port = this.visitKeyItems.parameters.port
          this.testForm.snmpV3Param.userName = this.visitKeyItems.parameters.username
          this.testForm.snmpV3Param.security = this.visitKeyItems.parameters.security
          this.testForm.snmpV3Param.authType = this.visitKeyItems.parameters.authType
          this.testForm.snmpV3Param.authPass = this.visitKeyItems.parameters.authPass
          this.testForm.snmpV3Param.privType = this.visitKeyItems.parameters.privType
          this.testForm.snmpV3Param.privPass = this.visitKeyItems.parameters.privPass
        }
        this.dialogVisitKeyVisible = false
      },
      visitKeyLoadPage(config) {
        if(!config) {
          config = {filters: []}
        }
        config.filters.push({ column: 'protocol', comparison: "IN", params: ["snmp", "snmpv3"], condition: "AND" })
        credentialService.page(config).then(res => {
          if (res.status == 200) {
            this.visitKeyPage = res.data.rows;
            this.visitKeyTableConfig.total = res.data.total;
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      },
      openResourceDialog() {
        this.indicatorResourceClassChange()
        this.resourceFormVisible = true
      },
      indicatorResourceClassChange() {
        let meta = 'Resource'
        let formName = this.__getMetaForm(meta, "RESOURCE", "config");
        if (formName == null || formName == "") {
          return;
        }
        formService.get(formName).then(res => {
          if (res.status == 200) {
            this.resource.config = this.__parseTableConfig(res.data.tableConfig, {});
            this.resource.config.selectMode = 'single'
            this.$refs.resourceTable.reloadData()
          } else {
            this.$error("加载表单失败", res);
          }
        }).catch(err => {
          this.$error("加载表单失败", err);
        });
      },
      loadResourcePage(config) {
        let meta = 'Resource'
        let formName = this.__getMetaForm(meta, "RESOURCE", "config");
        if (formName == null || formName == "") {
          return;
        }
        formDataService.page(formName, config, meta).then(res => {
          if (res.status == 200) {
            this.resource.page = res.data.rows;
            this.resource.config.total = res.data.total;
          } else {
            this.$error("读取失败", res.message);
          }
        })
      },
      closeResourceDialog() {
        this.resourceFormVisible = false
      },
      confirmResource() {
        let selection = this.$refs.resourceTable.getSelection();
        if (selection == null) {
          this.$message({
            message: '请选择资源',
            type: 'warning'
          });
          return
        }
        if(!selection.ip) {
          this.$message({
            message: '选择的资源地址为空，请重新选择',
            type: 'warning'
          });
          return
        }
        this.testForm.ipAddress = selection.ip
        this.resourceFormVisible = false
      }
    },
  };