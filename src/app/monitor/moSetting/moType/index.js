import LeftRightTemplate from '@/components/template/left-right-template';
import imgSeleUpload from '@/app/components/imgSeleUpload'
import iconService from "@/api/icon/iconService.js";
import cmdbService from "@/api/cmdb/cmdbService";
import componentTypeService from '@/api/monitor/moSetting/componentType/componentTypeService.js';
import metaSelect from '@/app/components/metaSelect';
import formSelect from '@/app/components/formSelect';

export default {
  name: 'moType',
  components: {
    LeftRightTemplate,
    imgSeleUpload,
    metaSelect,
    formSelect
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
        settings:{},
        properties: {},
        children: [],
      },
      tempForm: {
        name: "",
        label: "",
        parent: "",
        template: "RESOURCE",
        icon: "",
        description: "",
        flag: "1",
        children: []
      },
      propForm: {
        name: "",
        label: "",
        dataType: "string",
        source: "",
        length: 255,
        decimals: 2,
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
      rules: {
        name: [
          { required: true, message: '请输入类型标识', trigger: 'blur' }
        ],
      },
      tempAddRules: {
        name: [
          { required: true, message: '请输入类型标识', trigger: 'blur' }
        ],
      },
      propRules: {
        name: [
          { required: true, message: '请输入属性标识', trigger: 'blur' }
        ],
        dataType: [
          { required: true, message: '请选择数据类型', trigger: 'change' }
        ],
      },
      activeNames: ['1', '2', '3'],
      code: '',
      tableConfigBase: {
        selectMode: false,
        columns: [
          { name: "name", label: "属性标识", width: 100, sortable: false},
          { name: "label", label: "属性名称", width: 120, type: 'template', sortable: false},
          { name: "dataType", label: "数据类型", width: 100, type: 'template', sortable: false},
          { name: "description", label: "描述", width: 100, sortable: false },
          { name: "notNull", label: "非空", width: 50, type: 'template', sortable: false },
          { name: "defaultValue", label: "默认值", width: 100, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, sortable: false },
          { name: "updatedTime", label: "更新时间", type: Date, width: 100, sortable: false }
        ],
        sort: {},
        stripe: false
      },
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "属性标识", width: 100, sortable: false},
          { name: "label", label: "属性名称", width: 120, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 100, type: 'template', sortable: false },
          { name: "description", label: "描述", width: 100, sortable: false },
          { name: "notNull", label: "非空", width: 50, type: 'template', sortable: false },
          { name: "defaultValue", label: "默认值", width: 100, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, sortable: false },
          { name: "updatedTime", label: "更新时间", type: Date, width: 100, sortable: false }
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
      propertiesValues: {},
      systemPropertiesValues: [],
      ownPropertiesValues: [],
      isPropEdit: false,
      propDetailVisible: false,
      propDetailData: {},
      originalData: '',
      dialogComponentTypeVisible: false,
      relationTypeOptions: [
        { value: 'o2o', label: '一对一' },
        { value: 'o2n', label: '一对多' },
        { value: 'n2o', label: '多对一' },
        { value: 'n2n ', label: '多对多' },
      ],
      componentTypeTableConfig: {
        selectMode: "single",
        columns:[
          { name: "name", label: "标识", width:120, type:"router", router: {name: "componentTypeDetail", params: "name"}}, 
          { name: "label", label: "名称", width:120}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      componentTypePage: []
    }

  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  created() {
    this.resourceList = this.$store.getters.resourceInfo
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
      this.code = code
    },
    deleteImg() {
      this.code = ''
      this.form.icon = ''
      this.$refs.imgupload.resetUpload()
    },
    getData(hasForm) {
      cmdbService.getResourceTree("Resource").then(res => {
        if (res.status == 200) {
          this.treeData = res.data.children
          let obj = {}
          resourceInfo(this.treeData, obj)
          obj[res.data.name] = res.data
          this.$store.dispatch('resourceTree/addResourceInfo', obj)
        } else {
          this.$message.error(res.message);
        }
        const name = hasForm? this.form.name: this.treeData[0].name
        cmdbService.getResourceInfo(name).then(res => {
          if (res.status == 200) {
            this.form = res.data
            this.originalData = JSON.stringify(this.form)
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

      const resourceInfo = (res, obj) => {
        res.forEach(item => {
          obj[item.name] = item;
          if (item.children) 
            resourceInfo(item.children, obj);
        })
      }
    },
    metaChange(data) {
      if(data.name !== this.form.name && this.originalData !== JSON.stringify(this.form)) {
        this.$confirm('有数据未保存，要继续吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => { 
          this.getNodeInfo(data.name)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.form.name);
          })     
        })
      } else if(data.name !== this.form.name) {
        this.getNodeInfo(data.name)
      }
    },
    getNodeInfo(name) {
      this.toAdd = false
      cmdbService.getResourceInfo(name).then(res => {
        if (res.status == 200) {
          this.form = res.data
          this.originalData = JSON.stringify(this.form)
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
      if (e.stopPropagation) {
        e.stopPropagation()
      } else {
        e.cancelBubble = true
      }
      if(this.originalData !== JSON.stringify(this.form)) {
        this.$confirm('有数据未保存，要继续吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => { 
          this.tempForm = {
            name: "",
            label: "",
            parent: data.name,
            template: "RESOURCE",
            icon: "",
            description: "",
            flag: "1",
            children: [],
          }
      this.dialogAddVisible = true
          this.toAdd = true
          //将新增的节点的父节点浅拷贝给tempData
          this.tempData = data
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
          // this.$nextTick(() => {
          //   this.$refs.tree.setCurrentKey(this.form.name);
          // })     
        })
      } else {
        this.tempForm = {
        name: "",
        label: "",
        parent: data.name,
        template: "RESOURCE",
        icon: "",
        description: "",
        flag: "1",
        children: [],
        settings:{}
      }
        this.dialogAddVisible = true
      this.toAdd = true
      //将新增的节点的父节点浅拷贝给tempData
      this.tempData = data
      }
    },
    delMoTypeNode(e, data, node) {
      if (e.stopPropagation) {
        e.stopPropagation()
      } else {
      e.cancelBubble = true
      }
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        cmdbService.delResourceInfo(data.name).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '成功',
              type: 'success',
            });
            this.refreshResourceTree()
          } else {
            this.$message.error(res.message);
          } 
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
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
    dialogAdd() {
      this.isNameRepeated = false
      //包括英文和下划线
      var numReg = /^[a-zA-Z_]+$/
      var numRe = new RegExp(numReg)
      if (this.tempForm.name == '') {
        this.$message({
          message: '类型标识不能为空',
          type: 'warning',
        });
      } else if (this.tempForm.name != '' && !numRe.test(this.tempForm.name)) {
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
        if (this.tempForm.label == '') {
          this.tempForm.label = this.tempForm.name
        }
        // 调一下新增接口
        cmdbService.addResourceInfo(this.tempForm.parent, this.tempForm).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '成功',
              type: 'success'
            })
            this.form.name = this.tempForm.name
            this.form.label = this.tempForm.label
            this.form.parent = this.tempForm.parent
            this.form.template = this.tempForm.template
            this.form.icon = this.tempForm.icon
            this.form.description = this.tempForm.description
            this.form.flag = this.tempForm.flag
            this.form.children = this.tempForm.children
            cmdbService.cacheResourceTree().then(() => {
              this.resourceList = this.$store.getters.resourceInfo
            this.refreshResourceTree(true)

            this.dialogAddVisible = false
            this.tabName = 'overview'
            this.propertiesValues = {}
            this.systemPropertiesValues = []
            this.ownPropertiesValues = []
            this.tempData = {}
            this.toAdd = false
              this.$nextTick(() => { this.$refs.tree.setCurrentKey(this.tempForm.name) })
            })
          } else
            this.$message.error(res.message)
        })
      }
    },
    dialogDel() {
      this.dialogAddVisible = false
      this.toAdd = false
      // this.getNodeInfo(this.form.name)
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.form.name)
      })
    },
    dialogPropertiesDel() {
      this.addPropertiesVisible = false
      this.propForm = {
        name: "",
        label: "",
        dataType: "string",
        source: "",
        length: 255,
        decimals: 2,
        notNull: false,
        defaultValue: "",
        description: "",
        flag: "1"
      }
    },
    dialogPropertiesAdd() {
      this.$refs.form2.validate(async (valid) => {
        if (valid) {
          if(this.propForm.label === '') {
            this.propForm.label = this.propForm.name
          }
          if(!this.isPropEdit) { // 新增属性
            if(Object.keys(this.form.properties).includes(this.propForm.name)) {
              this.$message({
                message: '属性标识不能重复',
                type: 'warning',
              });
              return
            }
            if(this.propForm.dataType === 'component') {
              Reflect.deleteProperty(this.propForm, 'length')
              Reflect.deleteProperty(this.propForm, 'decimals')
              Reflect.deleteProperty(this.propForm, 'defaultValue')
            } else {
              Reflect.deleteProperty(this.propForm, 'meta')
            }
            this.ownPropertiesValues.push(this.propForm)
          }
          this.form.properties[this.propForm.name] = this.propForm
          this.addPropertiesVisible = false
        } else {
          return false
        }
      })
    },
    renderContent(h, { node, data, store }) {
      return (
        <span class="custom-tree-node" on-mouseover={() => { this.$set(data, 'is_show', true) }} on-mouseout={() => { this.$set(data, 'is_show', false) }}>
          <span>{node.label}</span>
          <span class="node-btns" style={{ 'visibility': data.is_show ? 'visible' : 'hidden' }}>
            {(!this.toAdd) && <svg-icon icon-class="add" style="width: 28px;height: 32px;padding: 4px 2px;" class-name="add" on-click={(e) => this.newMoTypeNode(e, data, node)} />}
            {(!this.toAdd) && <svg-icon icon-class="account-del" style="width: 28px;height: 32px;padding: 8px 6px;" class-name="account-del" on-click={(e) => this.delMoTypeNode(e, data, node)} />}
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
          if(this.code) {
            await iconService.confirmUpload(this.code)
            this.form.icon = this.code
          }
          if (this.form.label == '')
            this.form.label = this.form.name
          
          if(this.toAdd) {
            cmdbService.addResourceInfo(this.form.parent, this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                this.refreshResourceTree()
                this.tabName = 'overview'
              } else
                this.$message.error(res.message)
            })
          } else {
            cmdbService.updateResourceInfo(this.form.name, this.form).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                this.refreshResourceTree()
                this.tabName = 'overview'
              } else
                this.$message.error(res.message)
            })
          }
        } else {
          return false;
        }
      })       
    },
    openComponentTypeDialog() {
      this.dialogComponentTypeVisible = true
    },
    dataTypeChange() {
      if(this.propForm.dataType === 'component') {
        if(!Reflect.has(this.propForm, 'meta')) {
          this.$set(this.propForm, 'meta', {
            template: 'COMPONENT',
            name: '',
            label: '',
            relationType: 'o2o',
          })
        }
      } else {
        if(!Reflect.has(this.propForm, 'length')) {
          this.$set(this.propForm, 'length', 255)
        }
        if(!Reflect.has(this.propForm, 'decimals')) {
          this.$set(this.propForm, 'decimals', 2)
        }
        if(!Reflect.has(this.propForm, 'defaultValue')) {
          this.$set(this.propForm, 'defaultValue', "")
        }
      }
    },
    getComponentTypeList(config) {
      componentTypeService.queryComponentTypeList(config).then(res => {
        if(res.status == 200) {
          this.componentTypePage = res.data.rows
          this.componentTypeTableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    confirmComponentType() {
      const selectedComponentType = this.$refs.table.getSelection()
      if (selectedComponentType == null) {
        this.$message({
          message: '请选择数据源',
          type: 'warning'
        });
        return
      }
      this.propForm.meta.name = selectedComponentType.name
      this.propForm.meta.label = selectedComponentType.label
      this.dialogComponentTypeVisible = false
    }
  },
};