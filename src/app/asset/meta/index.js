import imgSetting from '@/app/components/imgSetting'
import iconService from "@/api/icon/iconService.js";
import assetService from "@/api/cmdb/assetService";
import componentTypeService from '@/api/cmdb/componentTypeService.js';
import metaSelect from '@/app/components/meta/select';
import formSelect from '@/app/components/form/select';
import enumSelect from '@/app/components/enum/select';
import resourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: 'moType',
  components: {
    imgSetting,
    metaSelect,
    formSelect,
    enumSelect,
    resourceMeta
  },
  data() {
    return {
      filterText: '',
      root: "",
      treeData: [],
      treeDataCopy: [],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      tabName: 'overview',
      asset: {
        id: null,
        name: "",
        label: "",
        parent: "",
        template: "ASSET",
        icon: "",
        description: "",
        flag: "1",
        settings:{form:{}},
        properties: {},
        children: [],
      },
      tempForm: {
        name: "",
        label: "",
        parent: "",
        template: "ASSET",
        icon: "",
        description: "",
        flag: "1",
        children: []
      },
      propForm: {
        name: "",
        label: "",
        dataType: "STRING",
        source: "",
        length: 255,
        decimals: 2,
        notNull: false,
        defaultValue: "",
        description: "",
        settings: {},
        flag: "1"
      },
      dialogAddVisible: false,
      addPropertiesVisible: false,
      isNameRepeated: false,
      toAdd: false,
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      tempAddRules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' },
          {
            pattern: /^[a-zA-Z0-9_]+$/,
            message: "类型标识必须为英文、下划线或数字",
          },
        ],
      },
      propRules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' },
          {
            pattern: /^[a-zA-Z0-9_]+$/,
            message: "属性标识必须为英文、下划线或数字",
          },
        ],
        dataType: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      code: '',
      tableConfigBase: {
        selectMode: false,
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#409EFF"}
          }
        },
        columns: [
          { name: "name", label: "属性标识", width: 100, sortable: false},
          { name: "label", label: "属性名称", width: 120, type: 'template', sortable: false},
          { name: "dataType", label: "数据类型", width: 100, type:"enum", enum: 'meta_property_type', sortable: false},
          { name: "description", label: "描述", width: 100, sortable: false },
          { name: "notNull", label: "非空", width: 60, widthFixed: true, type: 'template', sortable: false },
          { name: "defaultValue", label: "默认值", width: 100, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, sortable: false },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true, sortable: false }
        ],
        sort: {}
      },
      tableConfig: {
        selectMode: false,
        cellStyleFun: ({row, column, rowIndex, columnIndex}) => {
          if(column.property == 'label') {
            return { color: "#409EFF"}
          }
        },
        columns: [
          { name: "name", label: "属性标识", width: 100, sortable: false},
          { name: "label", label: "属性名称", width: 120, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 100, type:"enum", enum: 'meta_property_type', sortable: false },
          { name: "description", label: "描述", width: 100, sortable: false },
          { name: "notNull", label: "非空", width: 60, widthFixed: true, type: 'template', sortable: false },
          { name: "defaultValue", label: "默认值", width: 100, sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, sortable: false },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true, sortable: false }
        ],
        operation: {
          width: 80,
          actions: [
            { label: "修改", icon: "edit", permission: "monitor:program:edit", act: this.editProp },
            { label: "删除", icon: "delete", permission: "monitor:program:del", act: this.delProp }
          ]
        },
        sort: {},
      },
      propertiesValues: {},
      systemPropertiesValues: [],
      ownPropertiesValues: [],
      isPropEdit: false,
      propDetailVisible: false,
      propDetailData: {},
      originalData: '',
      dialogComponentTypeVisible: false,
      componentTypeTableConfig: {
        selectMode: "single",
        columns:[
          { name: "name", label: "标识", width:120, type:"router", router: {name: "componentTypeDetail", params: "name"}}, 
          { name: "label", label: "名称", width:120}, 
          { name: "description", label: "描述", width:150, sortable:false}, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80, widthFixed: true}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        sort: { column: 'updatedTime',order: 'desc'}
      },
      componentTypePage: [],
      syncForm: {
        syncList: []
      },
      syncRules: {
      },
      
    }

  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
    'syncForm.syncList': {
      handler(val) {
        this.refreshSyncRules()
      },
      deep: true
    },
  },
  created() {
    this.getData()
  },
  computed: {
    assetList() {
      return this.$store.getters.assetMeta
    }
  },
  methods: {
    openPropDialog(data) {
      this.propDetailData = data
      this.propDetailVisible = true
    },
    createProp() {
      this.isPropEdit = false
      this.propForm = {
        name: "",
        label: "",
        dataType: "STRING",
        source: "",
        length: 255,
        decimals: 2,
        notNull: false,
        defaultValue: "",
        description: "",
        settings: {},
        flag: "1"
      }
      this.propForm.source = this.asset.name
      this.addPropertiesVisible = true
    },
    createRule() {
      this.checkRuleEntire(() => {
        this.syncForm.syncList.push({
          conditions: {},
          label: "",
          resourceClass: "",
          type: 2,
          properties: []
        })
      })
    },
    resourceClassChange(resourceClass, index) {
      this.syncForm.syncList[index].properties = []
      if(resourceClass != null && resourceClass != '') {
        let res = this.__getMetaClass(resourceClass);
        if (JSON.stringify(res.properties) == "{}") {
          this.$error(val + "里没有field值")
        }
        else {
          for (var key in res.properties) {
            this.syncForm.syncList[index].properties.push({ label: res.properties[key].label, value: res.properties[key].name });
          }
        }
      }
    },
    checkRuleEntire(callback) {
      this.$refs.syncForm.validate(async (valid) => {
        if (valid) {
          callback()
        } else {
          return false
        }
      })
    },
    getTreeData() {
      return assetService.getAssetTree().then(res => {
        if (res.status == 200) {
          this.treeData = res.data.children
          this.$store.dispatch('meta/cacheAssetTree', res.data)
          let obj = {}
          this.assetInfo(this.treeData, obj)
          obj[res.data.name] = res.data
          this.$store.dispatch('meta/cacheAsset', obj)
        } else {
          this.$error("加载失败", res);
        }
      })
      
    },
    assetInfo(res, obj) {
      res.forEach(item => {
        obj[item.name] = item;
        if (item.children) {
          this.assetInfo(item.children, obj);
        }
      })
    },
    getData(hasForm) {
      this.getTreeData().then(() => {
        if(hasForm) {
          this.getAsset(this.asset.name)
        } else if(this.treeData && this.treeData.length > 0) {
          this.getAsset(this.treeData[0].name)
        }
        this.toAdd = false
      })
    },
    metaChange(data) {
      if(data.name !== this.asset.name && this.originalData !== JSON.stringify(this.asset)) {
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
            this.$refs.tree.setCurrentKey(this.asset.name);
          })     
        })
      } else if(data.name !== this.asset.name) {
        this.getNodeInfo(data.name)
      }
    },
    getNodeInfo(name) {
      this.toAdd = false
      this.getAsset(name)
      this.tabName = 'overview'
    },
    getAsset(name) {
      assetService.getClass(name).then(res => {
        if (res.status == 200) {
          this.asset = res.data
          const propertiesArray = Object.values(this.asset.properties)
          this.propertiesValues = {}
          this.systemPropertiesValues = []
          this.ownPropertiesValues = []
          propertiesArray.forEach(item => {
            if(item.source === 'Asset') {
              this.systemPropertiesValues.push(item)
            } else if(item.source === this.asset.name) {
              this.ownPropertiesValues.push(item)
            } else {
              if(!this.propertiesValues[item.source]) {
                this.propertiesValues[item.source] = []
              }
              this.propertiesValues[item.source].push(item)
            }
          })
          this.$nextTick(() => {
            this.originalData = JSON.stringify(this.asset)
            this.$refs.tree.setCurrentKey(this.asset.name);
          })
        } else {
          this.$error("读取失败", res);
        }
      })
      assetService.querySyncList(name).then(res => {
        if (res.status == 200) {
          this.syncForm.syncList = res.data
          this.syncForm.syncList && this.syncForm.syncList.length > 0 && this.syncForm.syncList.forEach((item, index) => {
            this.$set(item, 'properties', [])
            if(item.resourceClass != null && item.resourceClass != '') {
              let res = this.__getMetaClass(item.resourceClass);
              if (JSON.stringify(res.properties) == "{}") {
                this.$error(val + "里没有field值")
              }
              else {
                for (var key in res.properties) {
                  item.properties.push({ label: res.properties[key].label, value: res.properties[key].name, type: res.properties[key].dataType });
                }
              }
            }
          })
        } else {
          this.$error("读取失败", res.message);
        }
      })
    },
    refreshSyncRules() {
      this.syncRules = {}
      this.syncForm.syncList && this.syncForm.syncList.length > 0 && this.syncForm.syncList.forEach((item, index) => {
        this.syncRules['syncList.'+index+'.label'] = [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
        this.syncRules['syncList.'+index+'.resourceClass'] = [
          { required: true, message: '不能为空', trigger: 'change' }
        ]
        this.syncRules['syncList.'+index+'.conditions'] = [
          { validator: this.validateConditions, trigger: 'change' }
        ]
      })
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
      let parent = data == null? "Asset":data.name;
      if(this.originalData !== JSON.stringify(this.asset)) {
        this.$confirm('有数据未保存，要继续吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.newTypeOpen(parent);
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
          // this.$nextTick(() => {
          //   this.$refs.tree.setCurrentKey(this.asset.name);
          // })     
        })
      } else {
        this.newTypeOpen(parent);
      }
    },
    newTypeOpen(parent){
        this.tempForm = {
          name: "",
          label: "",
          parent: parent,
          template: "ASSET",
          icon: "",
          description: "",
          flag: "1",
          children: [],
          settings:{}
        }
        this.dialogAddVisible = true
        this.toAdd = true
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
        assetService.deleteClass(data.name).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.refreshAssetTree()
          } else {
            this.$error("删除失败", res);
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
        if (this.asset.name == item.name) {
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
        Reflect.deleteProperty(this.asset.properties, name)
      })
    },
    dialogAdd() {
      this.$refs.form1.validate((valid) => {
        if (valid) {
          this.isNameRepeated = false
          var numReg = /^[a-zA-Z0-9_]+$/
          var numRe = new RegExp(numReg)
          if (this.tempForm.name != '' && !numRe.test(this.tempForm.name)) {
            this.$message({
              message: '类型标识必须为英文、下划线或数字',
              type: 'warning',
            });
          }
          if (this.tempForm.name != '' && /^\d/.test(this.tempForm.name)) {
            this.$message({
              message: '类型标识不能以数字开头',
              type: 'warning',
            })
            return false
          }
          if (this.tempForm.name != '' && /^\_/.test(this.tempForm.name)) {
            this.$message({
              message: '类型标识不能以下划线开头',
              type: 'warning',
            })
            return false
          }
          if (this.nameIsRepeated(this.treeData)) {
            this.$message({
              message: '类型标识不能重复',
              type: 'warning',
            });
          } else {
            if (this.tempForm.label == '') {
              this.tempForm.label = this.tempForm.name
            }
            // 调一下新增接口
            assetService.createClass(this.tempForm.parent, this.tempForm).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                this.asset.name = this.tempForm.name
                this.asset.label = this.tempForm.label
                this.asset.parent = this.tempForm.parent
                this.asset.template = this.tempForm.template
                this.asset.icon = this.tempForm.icon
                this.asset.description = this.tempForm.description
                this.asset.flag = this.tempForm.flag
                this.asset.children = this.tempForm.children
                this.refreshAssetTree(true)
    
                this.dialogAddVisible = false
                this.tabName = 'overview'
                this.propertiesValues = {}
                this.systemPropertiesValues = []
                this.ownPropertiesValues = []
                this.toAdd = false
                  this.$nextTick(() => { this.$refs.tree.setCurrentKey(this.tempForm.name) })
              } else
                this.$error("新增失败", res)
            })
          }
        } else {
          return false;
        } 
      })
    },
    dialogDel() {
      this.dialogAddVisible = false
      this.toAdd = false
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.asset.name)
      })
    },
    dialogPropertiesDel() {
      this.addPropertiesVisible = false
      this.propForm = {
        name: "",
        label: "",
        dataType: "STRING",
        source: "",
        length: 255,
        decimals: 2,
        notNull: false,
        defaultValue: "",
        description: "",
        settings: {},
        flag: "1"
      }
    },
    dialogPropertiesAdd() {
      this.$refs.form2.validate(async (valid) => {
        if (valid) {
          var numReg = /^[a-zA-Z0-9_]+$/
          var numRe = new RegExp(numReg)
          if (this.propForm.name != '' && !numRe.test(this.propForm.name)) {
            this.$message({
              message: '属性标识必须为英文、下划线或数字',
              type: 'warning',
            })
            return false
          }
          if (this.propForm.name != '' && /^\d/.test(this.propForm.name)) {
            this.$message({
              message: '属性标识不能以数字开头',
              type: 'warning',
            })
            return false
          }
 
          if(!this.isPropEdit) { // 新增属性
            if(Object.keys(this.asset.properties).includes(this.propForm.name)) {
              this.$message({
                message: '属性标识不能重复',
                type: 'warning',
              });
              return
            }
            if(this.propForm.dataType === 'COMPONENT') {
              Reflect.deleteProperty(this.propForm, 'length')
              Reflect.deleteProperty(this.propForm, 'decimals')
              Reflect.deleteProperty(this.propForm, 'defaultValue')
            } else {
              Reflect.deleteProperty(this.propForm, 'asset')
            }
            this.ownPropertiesValues.push(this.propForm)
          }
          if(this.propForm.label === '') {
            this.propForm.label = this.propForm.name
          }
          this.asset.properties[this.propForm.name] = this.propForm
          this.addPropertiesVisible = false
        } else {
          return false
        }
      })
    },
    renderContent(h, { node, data, store }) {
      return (
        <span class="custom-tree-node">
          <span>{node.label}</span>
          <span class="node-btns">
            {(!this.toAdd) && <svg-icon icon-class="add" style="width: 28px;height: 32px;padding: 4px 2px;" class-name="add" on-click={(e) => this.newMoTypeNode(e, data, node)} />}
            {(!this.toAdd) && <svg-icon icon-class="delete" style="width: 28px;height: 32px;padding: 8px 6px;" class-name="delete" on-click={(e) => this.delMoTypeNode(e, data, node)} />}
          </span>
        </span>
      );
    },
    refreshAssetTree(hasForm) {
      this.getData(hasForm)
    },
    saveMoType() {
      this.$refs.asset.validate(async (valid) => {
        if (valid) {
          this.$refs.syncForm.validate(async (valid2) => {
            if (valid2) {
              if(this.code) {
                await iconService.confirmUpload(this.code)
                this.asset.icon = this.code
              }
              if (this.asset.label == '') {
                this.asset.label = this.asset.name
              }
              
              if(this.toAdd) {
                assetService.createClass(this.asset.parent, this.asset).then(res => {
                  if (res.status === 200) {  
                    assetService.createSync(this.asset.name, this.syncForm.syncList).then(res2 => {
                      this.$message({
                        message: '成功',
                        type: 'success'
                      })
                      this.refreshAssetTree(true)
                      this.tabName = 'overview'
                    })
                  } else
                    this.$error("创建失败", res)
                })
              } else {
                assetService.updateClass(this.asset.name, this.asset).then(res => {
                  if (res.status === 200) {
                    assetService.createSync(this.asset.name, this.syncForm.syncList).then(res2 => {
                      this.$message({
                        message: '成功',
                        type: 'success'
                      })
                      this.refreshAssetTree(true)
                      this.tabName = 'overview'
                    })
                  } else
                    this.$error("更新失败", res)
                })
              }
            } else {
              return false
            }
          })
          
        } else {
          return false;
        }
      })       
    },
    openComponentTypeDialog() {
      this.dialogComponentTypeVisible = true
    },
    dataTypeChange() {
      if(this.propForm.dataType === 'COMPONENT') {
        if(!Reflect.has(this.propForm, 'asset')) {
          this.$set(this.propForm, 'asset', {
            template: 'component',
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
          this.$error("读取失败", res);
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
      this.propForm.asset.name = selectedComponentType.name
      this.propForm.asset.label = selectedComponentType.label
      this.dialogComponentTypeVisible = false
    },
    delSyncItem(index) {
      this.syncForm.syncList.splice(index, 1)
    },
    validateConditions(rule, value, callback) {
      if(value && value.filters && value.filters.length != 0) {
        for(const f of value.filters) {
          if(f.column == null || f.column == '' || f.params == null || f.params == '') {
            return callback(new Error('请完善资源条件'));
          }
        }
        return callback();
      } else {
        return callback();
      }
    }
  },
};