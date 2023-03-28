import LeftRightTemplate from '@/components/template/left-right-template';
import imgSeleUpload from '@/app/components/imgSeleUpload'
import iconService from "@/api/icon/iconService.js";
import cmdbService from "@/api/cmdb/cmdbService";

export default {
  name: 'moType',
  components: {
    LeftRightTemplate,
    imgSeleUpload
  },
  data() {
    return {
      filterText: '',
      resourceList: null,
      treeData: [],
      treeDataCopy: [],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      tabName: 'overview',
      form: {
        id: null,
        name: "",
        label: "",
        parent: "",
        template: "RESOURCE",
        icon: "",
        description: "",
        flag: "1",
        properties: {},
        children: [],
      },
      propForm: {
        name: "",
        label: "",
        dataType: "",
        source: "",
        length: 0,
        decimals: 0,
        notNull: false,
        defaultValue: "",
        description: "",
        flag: "1"
      },
      dialogAddVisible: false,
      addPropertiesVisible: false,
      isNameRepeated: false,
      tempData: {},
      toAdd: false,
      getRowKeys(row) {
        return row["id"]
      },
      rules: {
        name: [
          { required: true, message: '请输入类型标识', trigger: 'blur' }
        ],
      },
      propRules: {
        name: [
          { required: true, message: '请输入类型标识', trigger: 'blur' }
        ],
      },
      activeNames: ['1', '2', '3'],
      iconList: {},
      tableConfigBase: {
        selectMode: false,
        columns: [
          { name: "name", label: "属性标识", width: 100},
          { name: "label", label: "属性名称", width: 120, type: 'template'},
          { name: "dataType", label: "数据类型", width: 100},
          { name: "description", label: "描述", width: 100 },
          { name: "notNull", label: "非空", width: 50, type: 'template' },
          { name: "defaultValue", label: "默认值", width: 100 },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80 },
          { name: "updatedTime", label: "更新时间", type: Date, width: 100 }
        ],
        sort: {},
        stripe: false
      },
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "属性标识", width: 100},
          { name: "label", label: "属性名称", width: 120, type: 'template' },
          { name: "dataType", label: "数据类型", width: 100 },
          { name: "description", label: "描述", width: 100 },
          { name: "notNull", label: "非空", width: 50, type: 'template' },
          { name: "defaultValue", label: "默认值", width: 100 },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80 },
          { name: "updatedTime", label: "更新时间", type: Date, width: 100 }
        ],
        operation: {
          width: 80,
          actions: [
            { label: "修改", icon: "account-edit", permission: "monitor:program:edit", isPermission: false, act: this.editProp },
            { label: "删除", icon: "account-del", permission: "monitor:program:del", isPermission: false, act: this.delProp }
          ]
        },
        sort: {},
        stripe: false,
      },
      data_type_options: [{
        label: 'string',
        value: 'string'
      }, {
        label: 'enum',
        value: 'enum'
      }, {
        label: 'percent',
        value: 'percent'
      }, {
        label: 'integer',
        value: 'integer'
      }, {
        label: 'timetick',
        value: 'timetick'
      }, {
        label: 'boolean',
        value: 'boolean'
      }, {
        label: 'long',
        value: 'long'
      }, {
        label: 'float',
        value: 'float'
      }, {
        label: 'double',
        value: 'double'
      }, {
        label: 'timestamp',
        value: 'timestamp'
      }, {
        label: 'datetime',
        value: 'datetime'
      }],
      propertiesValues: {},
      systemPropertiesValues: [],
      ownPropertiesValues: [],
      isPropEdit: false,
      propDetailVisible: false,
      propDetailData: {}
    }

  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  created() {
    this.resourceList = this.$store.getters.resourceInfo
    this.iconList = {}
    this.getData()
  },
  methods: {
    openPropDialog(data) {
      this.propDetailData = data
      this.propDetailVisible = true
    },
    createProp() {
      this.isPropEdit = false
      this.propForm.source = this.form.name
      this.addPropertiesVisible = true
    },
    upfinish(code) {
      this.form.icon = code
      this.iconList[this.form.name] = code
    },
    getData(hasForm) {
      cmdbService.getResourceTree("Resource").then(res => {
        if (res.status == 200) {
          this.treeData = res.data.children
        } else {
          this.$message.error(res.message);
        }
        const name = hasForm? this.form.name: this.treeData[0].name
        cmdbService.getResourceInfo(name).then(res => {
          if (res.status == 200) {
            this.form = res.data
            const propertiesArray = Object.values(this.form.properties)
            this.propertiesValues = {}
            this.systemPropertiesValues = []
            this.ownPropertiesValues = []
            propertiesArray.forEach(item => {
              if(item.source === 'Resource') {
                this.systemPropertiesValues.push(item)
              } else if(item.source === this.form.name) {
                this.ownPropertiesValues.push(item)
              } else {
                if(!this.propertiesValues[item.source]) {
                  this.propertiesValues[item.source] = []
                }
                this.propertiesValues[item.source].push(item)
              }
            })
            this.activeNames = ['1', '2', '3']
            for(let i = 4; i < Object.keys(this.propertiesValues).length + 4; i++) {
              this.activeNames.push(i + '')
            }
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.form.name);
            })
          } else {
            this.$message.error(res.message);
          }
        })
        this.toAdd = false
      })
    },
    getMoTypeInfo(data) {
      this.toAdd = false
      cmdbService.getResourceInfo(data.name).then(res => {
        if (res.status == 200) {
          this.form = res.data
          const propertiesArray = Object.values(this.form.properties)
          this.propertiesValues = {}
          this.systemPropertiesValues = []
          this.ownPropertiesValues = []
          propertiesArray.forEach(item => {
            if(item.source === 'Resource') {
              this.systemPropertiesValues.push(item)
            } else if(item.source === this.form.name) {
              this.ownPropertiesValues.push(item)
            } else {
              if(!this.propertiesValues[item.source]) {
                this.propertiesValues[item.source] = []
              }
              this.propertiesValues[item.source].push(item)
            }
          })
          this.tabName = 'overview'
          this.activeNames = ['1', '2', '3']
          for(let i = 4; i < Object.keys(this.propertiesValues).length + 4; i++) {
            this.activeNames.push(i + '')
          }
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.form.name);
          })
        } else {
          this.$message.error(res.message);
        }
      })
      if (this.form.title == '') {
        this.form.title = this.form.name    
      }
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    newMoTypeNode(e, data, node) {
      this.dialogAddVisible = true
      this.form = {
        name: "",
        label: "",
        parent: data.name,
        template: "RESOURCE",
        icon: "",
        description: "",
        flag: "1",
        children: [],
      }
      e.cancelBubble = true
      this.toAdd = true
      //将新增的节点的父节点浅拷贝给tempData
      this.tempData = data
    },
    //ok,根据node的name判断是否重复
    nameIsRepeated(node = []) {
      for (let item of node) {
        if (this.form.name == item.name) {
          this.isNameRepeated = true
          return
        }
        if (item.children !=null && item.children.length > 0) {
          this.nameIsRepeated(item.children)
        }
      }
    },
    editProp(row) {
      this.isPropEdit = true
      this.propForm = row
      this.addPropertiesVisible = true
    },
    delProp({name}) {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => { 
        this.ownPropertiesValues.splice(this.ownPropertiesValues.findIndex(item => item.name == name), 1)
        Reflect.deleteProperty(this.form.properties, name)
      })
    },
    //ok，新增菜单弹窗界面的提交按钮
    dialogAdd() {
      this.isNameRepeated = false
      //包括英文和下划线
      var numReg = /^[a-zA-Z_]+$/
      var numRe = new RegExp(numReg)
      if (this.form.name == '') {
        this.$message({
          message: '类型标识不能为空',
          type: 'warning',
        });
      } else if (this.form.name != '' && !numRe.test(this.form.name)) {
        this.$message({
          message: '类型标识必须为全英文或下划线',
          type: 'warning',
        });
      } else if (this.nameIsRepeated(this.treeData)) {
        this.$message({
          message: '类型标识不能重复',
          type: 'warning',
        });
      } else {
        if (this.form.label == '') {
          this.form.label = this.form.name
        }
        //确定当前新增的node在树中的具体位置是this.tempData的子节点
        // this.tempData.children.push(this.form)


        // 调一下新增接口
        cmdbService.addResourceInfo(this.form.parent, this.form).then(res => {
          if (res.status === 200) {
            this.$message({
              message: res.message,
              type: 'success'
            })
            this.refreshResourceTree(true)

            this.dialogAddVisible = false
            this.tabName = 'overview'
            this.propertiesValues = {}
            this.systemPropertiesValues = []
            this.ownPropertiesValues = []
            this.$nextTick(() => { this.$refs.tree.setCurrentKey(this.form.name) })
          } else
            this.$message.error(res.message)
        })


      }
    },
    dialogDel() {
      this.dialogAddVisible = false
      this.toAdd = true
      this.getMoTypeInfo(this.tempData)
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.tempData.name)
      })
    },
    dialogPropertiesDel() {
      this.addPropertiesVisible = false
      this.propForm = {
        name: "",
        label: "",
        dataType: "",
        source: "",
        length: 0,
        decimals: 0,
        notNull: false,
        defaultValue: "",
        description: "",
        flag: "1"
      }
    },
    dialogPropertiesAdd() {
      if(!this.isPropEdit) { // 新增属性
        if(Object.keys(this.form.properties).includes(this.propForm.name)) {
          this.$message({
            message: '属性标识不能重复',
            type: 'warning',
          });
          return
        }
        this.ownPropertiesValues.push(this.propForm)
      }
      this.form.properties[this.propForm.name] = this.propForm
      this.addPropertiesVisible = false
    },
    renderContent(h, { node, data, store }) {
      return (
        <span class="custom-tree-node" on-mouseover={() => { this.$set(data, 'is_show', true) }} on-mouseout={() => { this.$set(data, 'is_show', false) }}>
          <span>{node.label}</span>
          <span class="node-btns" style={{ 'visibility': data.is_show ? 'visible' : 'hidden' }}>
            {(!this.toAdd) && <i class="btn-icon el-icon-circle-plus-outline" on-click={(e) => this.newMoTypeNode(e, data, node)}></i>}
          </span>
        </span>
      );
    },
    refreshResourceTree(hasForm) {
      this.getData(hasForm)
    },
    saveMoType() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if(Object.keys(this.iconList).length > 0) {
            await iconService.batchConfirmUpload(Object.values(this.iconList))
          }
          if(this.toAdd) {
            cmdbService.addResourceInfo(this.form.parent, this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: res.message,
                  type: 'success'
                })
                this.refreshResourceTree()
              } else
                this.$message.error(res.message)
            })
          } else {
            cmdbService.updateResourceInfo(this.form.name, this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: res.message,
                  type: 'success'
                })
                this.refreshResourceTree()
              } else
                this.$message.error(res.message)
            })
          }
        } else {
          return false;
        }
      })       
    },
  },
};