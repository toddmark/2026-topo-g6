import imgSetting from '@/app/components/imgSetting'
import metaService from "@/api/cmdb/metaService";
import permissionService from "@/api/permission/permissionService";
import componentTypeService from '@/api/cmdb/componentTypeService.js';
import resourceService from '@/api/cmdb/resourceService.js';
import metaSelect from '@/app/components/meta/select';
import formSelect from '@/app/components/form/select';
import enumSelect from '@/app/components/enum/select';
import dataPermission from '@/app/resource/meta/components/dataPermission';
import { nameValidator } from "./utils/validate";
import { removeDisabledMeta } from "./utils/index";
import { getArray, getObject } from '@/utils';

export default {
  name: 'moType',
  components: {
    imgSetting,
    metaSelect,
    formSelect,
    enumSelect,
    dataPermission,
  },
  data() {
    return {
      filterText: '',
      treeData: [],
      treeDataCopy: [],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      tabName: 'overview',
      resourceList: {},
      meta: {
        id: null,
        name: "",
        label: "",
        parent: "",
        template: "RESOURCE",
        icon: "",
        description: "",
        flag: "1",
        settings:{
          hidden: false,
          form:{}
        },
        properties: {},
        children: [],
        // permission: {
        //   permissions: [],
        //   resourceMetaClass: "",
        //   resourceMetaId: null,
        // },
      },
      originalMeta: {},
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
          {
            pattern: /^(?![0-9])/,
            message: "类型标识不能以数字开头",
          },
          {
            pattern: /^(?!\_)/,
            message: "类型标识不能以下划线开头",
          },
          {
            validator: (rule, value, callback) => nameValidator({rule, value, callback, vm: this}),
            trigger: 'blur'
          }
        ],
      },
      propRules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        dataType: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
      },
      code: '',
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "name", label: "属性标识", width: 100, sortable: false},
          { name: "label", label: "属性名称", width: 120, type: 'template', sortable: false },
          { name: "dataType", label: "数据类型", width: 100, type:"enum", enum: 'meta_property_type', sortable: false },
          { name: "description", label: "描述", width: 100, sortable: false },
          { name: "notNull", label: "非空", width: 60, widthFixed: true, type: 'template', sortable: false },
          { name: "defaultValue", label: "默认值", width: 100, type: 'template', sortable: false },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, sortable: false },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true, sortable: false }
        ],
        operation: {
          width: 80,
          actions: [
            { label: "修改", icon: "edit",  act: this.editProp , validate: (row) =>{ return row.source == this.meta.name}},
            { label: "删除", icon: "delete", act: this.delProp , validate: (row) =>{ return row.source == this.meta.name}}
          ]
        },
      },
      propertiesValues: {},
      loading: false,
      isPropEdit: false,
      propDetailVisible: false,
      propDetailData: {},
      dialogComponentTypeVisible: false,
      componentTypeTableConfig: {
        selectMode: "single",
        columns:[
          { name: "name", label: "标识", width:120, type:"router", router: {name: "componentTypeDetail", params: "name"}},
          { name: "label", label: "名称", width:120},
          { name: "description", label: "描述", width:150, sortable:false},
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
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
    this.getData().then(() => {
      this.$nextTick(() => {
        this.unsave = false
        this.$watchPropsChange(['meta'] )
      })
    })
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
        source: this.meta.name,
        length: 255,
        decimals: 2,
        notNull: false,
        defaultValue: "",
        description: "",
        settings: {},
        flag: "1",
      }
      this.addPropertiesVisible = true
    },
    getTreeData() {
      return metaService.getResourceTree({all: true}).then(res => {
        if (res.status == 200) {
          this.treeData = res.data.children
          let copyData = JSON.parse(JSON.stringify(res.data))
          removeDisabledMeta(copyData)
          this.$store.dispatch('meta/cacheResourceTree', copyData)
          let obj = this.getMetaObject(copyData)
          this.$store.dispatch('meta/cacheResource', obj)
          this.resourceList = this.getMetaObject(res.data)
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getMetaObject(copyData) {
      let obj = {}
      this.resourceInfo(copyData.children, obj)
      obj[copyData.name] = copyData
      return obj
    },
    resourceInfo(res, obj) {
      res.forEach(item => {
        obj[item.name] = item;
        if (item.children)
          this.resourceInfo(item.children, obj);
      })
    },
    getData() {
      return new Promise((resolve, reject) => {
        this.getTreeData().then(() => {
          const node = this.$refs.tree.getNode(this.meta.name)
          const name = node? this.meta.name: this.treeData[0].name
          this.toAdd = false
          this.getMeta(name).then(resolve, reject)
        })
      })
    },
    async metaChange(data, node) {
      // 避免重复点击
      if (this.loading) return;

      if(this.unsave) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要继续吗?",
        });

        if (action !== "confirm") {
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.meta.name);
          })
          return;
        };

        this.loading = true;
        await this.getNodeInfo(data.name).catch(() => {});
      } else if(data.name !== this.meta.name) {
        this.loading = true;
        await this.getNodeInfo(data.name).catch(() => {});
      }

      this.loading = false;
    },
    getNodeInfo(name) {
      this.toAdd = false
      return this.getMeta(name).then(() => {
        this.tabName = 'overview'
        this.$nextTick(() => {
          this.unsave = false
        })
      })
    },
    getPermissionByResourceId(params) {
      return permissionService.getPermissionByResourceId(params)
        .then((res) => {
          if (res.status == 200) {
            return res.data;
          }
        }).catch(() => void 0);
    },
    getMeta(name) {
      return metaService.get("resource", name).then(async res => {
        if (res.status == 200) {
          // const permission = {};
          // const permissions = await this.getPermissionByResourceId({id: res.data.id});

          // permission.permissions = getArray(permissions);
          // permission.resourceMetaClass = res.data.name;
          // permission.resourceMetaId = res.data.id;

          // this.meta = { ...res.data, permission };

          this.meta = res.data;
          this.originalMeta = JSON.parse(JSON.stringify(res.data));
          if(!Reflect.has(this.meta.settings, 'hidden')) {
            this.$set(this.meta.settings, 'hidden', false)
          }
          if(!Reflect.has(this.meta, 'disabled')) {
            this.$set(this.meta, 'disabled', false)
          }
          const propertiesArray = Object.values(this.meta.properties)
          this.propertiesValues = {}
          let bloods = this.__getMetaBloods(this.meta.name);
          for(let blood of bloods){
            this.propertiesValues[blood] = [];
          }
          propertiesArray.forEach(item => {
              if(!this.propertiesValues[item.source]) {
                this.propertiesValues[item.source] = []
              }
              this.propertiesValues[item.source].push(item)
            // }
          })
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.meta.name);
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    newMoTypeNode(e, data, node) {
      if (e.stopPropagation) {
        e.stopPropagation()
      } else {
        e.cancelBubble = true
      }
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要继续吗?', '提示', {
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
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
          // this.$nextTick(() => {
          //   this.$refs.tree.setCurrentKey(this.meta.name);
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
      }
    },
    delMoTypeNode(e, data, node) {
      if (e.stopPropagation) {
        e.stopPropagation()
      } else {
      e.cancelBubble = true
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        metaService.deleteMeta(data.name).then(res => {
          if(res.status === 200) {
            this.$refs.tree.remove(data.name)
            this.$deleteInfo(res.data);
            this.refreshResourceTree()
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    editProp(row) {
      this.isPropEdit = true
      this.propForm = row
      this.addPropertiesVisible = true
    },
    delProp({name}) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.propertiesValues[this.meta.name].splice(this.propertiesValues[this.meta.name].findIndex(item => item.name == name), 1)
        this.$delete(this.meta.properties, name)
      })
    },
    dialogAdd() {
      this.$refs.form1.validate((valid) => {
        if (valid) {
          if (this.tempForm.label == '') {
            this.tempForm.label = this.tempForm.name
          }
          // 调一下新增接口
          metaService.create("resource", this.tempForm.parent, this.tempForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              })
              this.meta.name = this.tempForm.name
              this.meta.label = this.tempForm.label
              this.meta.parent = this.tempForm.parent
              this.meta.template = this.tempForm.template
              this.meta.icon = this.tempForm.icon
              this.meta.description = this.tempForm.description
              this.meta.flag = this.tempForm.flag
              this.meta.children = this.tempForm.children
              this.dialogAddVisible = false
              this.tabName = 'overview'
              this.propertiesValues = {}
              this.toAdd = false
              this.$nextTick(() => {
                this.$refs.tree.setCurrentKey(this.tempForm.name)
                this.refreshResourceTree()
              })
            } else
              // this.$message.error(res.message)
              this.$errorTip(res.message)
          })
        } else {
          return false;
        }
      })
    },
    dialogDel() {
      this.dialogAddVisible = false
      this.toAdd = false
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.meta.name)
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
            if(Object.keys(this.meta.properties).includes(this.propForm.name)) {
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
              Reflect.deleteProperty(this.propForm, 'meta')
            }

            const newList = [ ...this.propertiesValues[this.meta.name], this.propForm ];
            this.$set(this.propertiesValues, this.meta.name, newList);
          }
          if(this.propForm.label === '') {
            this.propForm.label = this.propForm.name
          }
          this.$set(this.meta.properties, this.propForm.name, this.propForm)
          this.addPropertiesVisible = false
        } else {
          return false
        }
      })
    },
    renderContent(h, { node, data, store }) {
      return (
        <span class="custom-tree-node">
          <hite-tooltip content={node.label}>
            <div class="label-icon">
              <span>{node.label}</span>
            </div>
          </hite-tooltip>
          <span class="node-btns">
            {(!this.toAdd) && <svg-icon icon-class="add" style="width: 28px;height: 32px;padding: 4px 2px;" class-name="add" on-click={(e) => this.newMoTypeNode(e, data, node)} />}
            {((!this.toAdd) && data.flag != '0') && <svg-icon icon-class="delete" style="width: 28px;height: 32px;padding: 8px 6px;" class-name="delete" on-click={(e) => this.delMoTypeNode(e, data, node)} />}
          </span>
        </span>
      );
    },
    refreshResourceTree() {
      return this.getData().then(() => {
        this.unsave = false
      })
    },
    validateLabelFormatChange() {
      return new Promise(async (resolve, reject) => {
        // ■从无到有或者修改格式，格式化修改所有该类型资源的label(此处前端需用户手动确认)
        // ■从有到无，不修改
        const isChange =
          this.meta.settings.labelFormat &&
          this.originalMeta.settings.labelFormat !==
            this.meta.settings.labelFormat;

        if (isChange) {
          const { action } = await this.$customHiteConfirm({
            text: "是否需要修改原有名称?",
            buttons: [
              {
                text: "保存修改",
                props: {
                  type: "primary",
                },
                key: "updateCurrentLabel",
                action: "updateCurrentLabel",
              },
              {
                text: "保存不修改",
                props: {
                  type: "primary",
                },
                key: "keepCurrentLabel",
                action: "keepCurrentLabel",
              },
            ],
          });

          const labelFormatUpdate = action === "updateCurrentLabel";

          resolve(labelFormatUpdate);
        } else {
          resolve(false);
        }
      });
    },
    saveMoType() {
      this.$refs.meta.validate(async (valid) => {
        // const dataPermissionValid = await this.$refs.dataPermission.validate();

        // 只权限校验未通过，转到权限tab
        // if (valid && !dataPermissionValid) {
        //   this.tabName = "permission";
        // }

        // if (valid && dataPermissionValid) {
        if (valid) {
          // 校验名称格式是否发生变化
          const labelFormatUpdate = await this.validateLabelFormatChange();
          this.meta.settings.labelFormatUpdate = labelFormatUpdate;

          if (this.meta.label == '')
            this.meta.label = this.meta.name

          if(this.toAdd) {
            metaService.create("resource", this.meta.parent, this.meta).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '保存成功',
                  type: 'success'
                })
                this.tabName = 'overview'
                this.refreshResourceTree().then(() => {
                  this.$refs.tree.filter(this.filterText)
                })
              } else
                // this.$message.error(res.message)
                this.$errorTip(res.message)
            })
          } else {
            metaService.update("resource", this.meta.name, this.meta).then(res => {
              if (res.status === 200) {
                this.$message({
                  message: '保存成功',
                  type: 'success'
                })
                this.tabName = 'overview'
                this.refreshResourceTree().then(() => {
                  this.$refs.tree.filter(this.filterText)
                })
              } else
                // this.$message.error(res.message)
                this.$errorTip(res.message)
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
      if(this.propForm.dataType === 'COMPONENT') {
        if(!Reflect.has(this.propForm, 'meta')) {
          this.$set(this.propForm, 'meta', {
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
        } else {
          this.propForm.defaultValue = ""
        }
        if(this.propForm.dataType === 'BOOLEAN'){
          this.$set(this.propForm, 'defaultValue', "0")
        }
        if(this.propForm.dataType === 'TIMESTAMP'){
          this.$set(this.propForm, 'defaultValue', "${CURRENT_TIMESTAMP}")
        }
      }
    },
    getComponentTypeList(config) {
      componentTypeService.queryComponentTypeList(config).then(res => {
        if(res.status == 200) {
          this.componentTypePage = res.data.rows
          this.componentTypeTableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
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
    },
    changeUnsave2True() {
      this.unsave = true;
    },
    checkHasResources(val) {
      // 资源类型下存在资源，则不能禁用
      if(val) {
        resourceService.page({
          metaClass: this.meta.name,
          pageNum: 1,
          pageSize: 1,
        }).then(res => {
          if (res.status == 200) {
            const list = res.data.rows;
            if(list && list.length > 0) {
              this.$message({
                message: '资源类型['+ this.meta.label +']下已存在资源，不能禁用！',
                type: 'warning'
              });
              this.meta.disabled = false
              return
            }
          } else {
            this.$errorTip("读取资源失败：" + res.message);
          }
        })
      }
    }
  },
  computed: {
    defaultDate:{
      get(){
        if(this.propForm.defaultValue == "${CURRENT_TIMESTAMP}"){
          return true;
        }else{
          return false;
        }
      },
      set(val){
        if(val){
          this.$set(this.propForm, 'defaultValue', "${CURRENT_TIMESTAMP}")
        }else{
          this.$set(this.propForm, 'defaultValue', "")
        }
      }
    },
    noImageIconClass() {
      return this.$$theme === 'dark' ? "close-white" : "close";
    },
    isShowAvatar() {
      const excludeMetas = ["Link"];
      return !excludeMetas.some((excludeMeta) =>
        this.__isMeta(this.meta.name, excludeMeta)
      );
    },
    isNotAbstraction() {
      return this.meta.abstraction === "0";
    },
    isAbstraction() {
      return this.meta.abstraction === "1";
    },
    sourceList() {
      return this.__getMetaBloods(this.meta.name);
    },
  }
};
