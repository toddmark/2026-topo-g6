import menuService from '@/api/systemSetting/menu/menuService.js';
import roleService from "@/api/systemSetting/role/roleService";
import imgSetting from '@/app/components/imgSetting'
import formSelect from '@/app/components/form/select'
import RoleSelectTable from '@/app/components/role/selectTable/index.vue';
import { getCategoryTree } from "@/api/topology";
import dashboardService from '@/api/home/dashboard/dashboardService.js';
import { getString, getArray } from "@/utils/index";
import { handleFilterData, levelOrderTraversal} from "@/utils/tree";
import { validateCarouselTabs } from "./utils/index";
import { queryAllRolesId } from "./utils/request";

export default {
  name: 'hportalMenu',
  components: {
    imgSetting,
    formSelect,
    RoleSelectTable,
  },
  data() {
    return {
      filterText: '',
      treeData: [],
      treeDataCopy: "",
      defaultProps: {
        //label	指定节点标签为节点对象的某个属性值
        //children	指定子树为节点对象的某个属性值
        children: 'children',
        label: 'title'
      },
      rolesPrivilsSeq: 0, // 角色权限记录的序列，只增不减，防止重复
      form: {
        id: null,
        name: "",
        title: "",
        type: "",
        icon: "",
        path: '',
        url: "",
        parameters: {},
        description: "",
        flag: "",
        children: [],
      },
      tempForm: {
        id: null,
        name: "",
        title: "",
        type: "",
        icon: "",
        path: '',
        url: "",
        parameters: {},
        description: "",
        flag: "",
        children: [],
      },
      dashboardLabel: "",
      visible: true,
      dialogAddVisible: false,
      isNameRepeated: false,
      tempData: {},
      rightId: null,
      dialogReviewVisible: false,
      dialogDashBoardVisible: false,
      dialogRoleVisible: false,
      toAdd: false,
      isSelectNodeLeaf: false,
      roleTableData: [],
      roleTotalCount: 0,
      roleCurrentPage: 1,
      rolePageSizes: [10, 20, 30, 40],
      rolePageSize: 10,
      selectDashBoard: null,
      selectRoles: [],
      authTableData: [],
      carouselTabs: [{ index: 0, title: "第1页", type: "page", url: "" }],
      carouselTabsConfig: {
        selectMode: false,
        dragRow: true,
        rowKey: 'index',
        columns: [
          { name: "type", label: "页面类型", width: 150, widthFixed: true, type: 'template', sortable: false },
          { name: "title", label: "页面标题", width: 200, type: 'template', sortable: false },
          { name: "content", label: "页面内容", width: 200, type: 'template', sortable: false },
        ],

        operation: {
          actions: [
            {
              label: "删除",
              icon: "delete",
              act: this.deleteTab,
              hide: true,
              validate: (row, index) => {
                return index !== 0;
              },
            },
          ]
        },

        sort: { column: 'updatedTime', order: 'desc' },

      },
      carouselTabsReadonlyConfig: {
        selectMode: false,
        rowKey: 'index',
        columns: [
          { name: "type", label: "页面类型", width: 150, widthFixed: true, type: 'template', sortable: false },
          { name: "title", label: "页面标题", width: 200, type: 'template', sortable: false },
          { name: "content", label: "页面内容", width: 200, type: 'template', sortable: false },
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      carouselOptions: [],
      activeName: 0,
      carouselTopoTree: [],
      getRowKeys(row) {
        return row["id"]
      },
      rules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        type: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        'parameters.props.dashboardName': [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        'parameters.form': [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        path: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      addRules: {
        name: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      newAuthData: {
        rolesPrivilsSeq: 0,
        roles: [],
        privils: []
      },
      edite: false,
      iconList: {},
      dashboardTableConfig: {
        selectMode: "single",
        columns: [
          { name: "label", label: "名称", width: 150 },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },
        ],
        sort: { column: 'updatedTime', order: 'desc' },
      },
      dashboardPage: [],
      hasNewOrg: false,
      hasDeleteOrg: false,
      roleTableLoaded: true,
      lastForm: null,
      currentLeftMenu: null,
      roleTypes: [],
      /**
       * 关于 data.roleIds 的说明：
       * roleIds 本应属于 data.form.roleId 的一个字段。但是在 roleChangeHandle 时，发现该字段会被刷新多次，watch form后发现。
       * 有不明来源会修改 form。导致 roleId 的正确值无法被成功写入。所以需要外部 data.roleIds 存储正确的值。在每次form变化时，强制修正
       * 这里面有两个坑未解决： 1 roleChangeHandle 的频繁调用 2 form 未知来源的触发
       */
      roleIds: []
    }
  },

  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
    carouselTabs: {
      handler(val){
        this.form.parameters.tabs = val;
      },
      deep: true
    },
    form: {
      handler(val) {
        val.roleIds = this.roleIds;
        this.form = val
      },
      deep: true
    },
  },

  computed: {
    isReadonly() {
      return !this.toAdd && !this.edite
    },
    iframeSrc() {
      const { path } = this.form;
      const reg = /^(https?:|http:)/;
      const hasProtocol = reg.test(path);
      const url = hasProtocol ? path : `http://${path}`;

      return url;
    },
  },
  created() {
    this.iconList = {}
    this.init().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['treeData'])
      })
    });
  },
  methods: {
    init() {
      return new Promise((resolve, reject) => {
        this.edite = false
        this.toAdd = false
        this.isSelectNodeLeaf = false
        this.getData().then(() => {
          this.form = this.treeData[0]
          this.refreshRoleTable();
          resolve()
          this.initCarouselOptions()
          if (this.form.type === 'dashboard' && this.form.parameters.props.dashboardName) {
            this.fetchDashboardLabel(this.form.parameters.props.dashboardName)
          }
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.form.name);
          })
        })
      })
    },
    initCarouselOptions() {
      this.carouselOptions = JSON.parse(JSON.stringify(this.treeData));

      function recombineTree(data) {
        for (let i = 0; i < data.length; i++) {
          data[i] = {
            children: data[i].children,
            value: data[i].name + '~~' + data[i].url,
            label: data[i].title,
            name: data[i].name,
            disabled: ['outer','carousel'].includes(data[i].type) || data[i].name === 'menu' || data[i].flag === '1' ,
          }
          if (data[i].children && data[i].children.length === 0) {
            delete data[i].children;
          } else if (data[i].children && data[i].children.length > 0) {
            recombineTree(data[i].children);
          }
        }
      }

      recombineTree(this.carouselOptions);
      this.getCategoryTree();
    },
    refreshRoleTable() {
      this.roleTableLoaded = false;
      this.$nextTick(() => {
        this.roleTableLoaded = true;
      });
    },
    refresh() {
      this.getData().then(() => {
        this.form = this.treeData[0]
        if (this.form.type === 'dashboard' && this.form.parameters.props.dashboardName) {
          this.fetchDashboardLabel(this.form.parameters.props.dashboardName)
        }
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.form.name);
          this.unsave = false
          this.hasNewOrg = false
          this.hasDeleteOrg = false
        })
      })
    },
    iconChange() {

    },
    canEditor() {
      this.edite = true
      this.$nextTick(() => {
        this.$refs.form.clearValidate();
      })
    },
    // 返回
    async exitEditing() {
      const { ifContinue } = await this.checkIfChange();
      if (!ifContinue) return;

      this.edite = false;
      this.treeData = JSON.parse(this.treeDataCopy);

      levelOrderTraversal({
        root: this.treeData,
        cb: ({ node, level }) => {
          if (node.name === this.lastForm.name) {
            this.form = node;
            return true;
          }
        },
      });

      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.form.name)
        this.unsave = false
      })
    },
    // 检查是否未保存
    checkIfChange() {
      return new Promise((resolve, reject) => {
        // 判断是否有修改
        if (this.unsave) {
          this.$hiteConfirm('有数据未保存，要继续吗?', '提示', {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => resolve({ ifContinue: true })).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            });
            resolve({ ifContinue: false });
          })
        } else {
          resolve({ ifContinue: true });
        }
      });
    },
    allowDrop(draggingNode, dropNode, type) {
      if (
        dropNode.data.type === "group" &&
        (dropNode.parent == null || dropNode.parent.parent == null)
      ) {
        return false;
      }

      // 如果是插入至目标节点
      if (type === "inner") {
        // 判断目标节点是否是inner
        const isInnerDrop = "inner" === dropNode.data.type;
        // 判断url是否是以.vue结尾
        const isDropEndsWidthVue = getString(dropNode.data.url).endsWith(
          ".vue"
        );
        // 判断是否是总览页面
        const isOverviewDrop =
          dropNode.data.type === "dashboard" ||
          dropNode.data.name === "overview";
        // 判断是否是page页面
        const isPageDrop =
          (isInnerDrop && isDropEndsWidthVue) || isOverviewDrop;

        if (isPageDrop) {
          return false;
        }
      }

      // 获取当前拖拽的节点的层级
      const draggingLevel = draggingNode.level;
      // 获取目标节点的层级
      const dropLevel = dropNode.level;

      // 禁止二级节点拖拽到一级节点
      if (draggingLevel > 1 && dropLevel === 1) {
        return false;
      }

      // 其他情况允许拖拽
      return true;
    },
    allowDrag(node) {
      if (node.level === 1) {
        return false
      }
      return true
    },
    getData() {
      return menuService.queryMenu().then(res => {
        if (res.status == 200) {
          this.treeData = handleFilterData({
            root: res.data,
            cb({ node }) {
              const ifDevMenu = node.name === "dev";

              return !ifDevMenu;
            },
          });

          this.treeDataCopy = JSON.stringify(this.treeData);
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    fetchDashboardLabel(name) {
      return dashboardService.queryDashboardByName(name).then(res => {
        if (res.status == 200) {
          this.dashboardLabel = res.data.label
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getMenuInfo(data, node) {
      this.currentLeftMenu = data;
      this.toAdd = false
      this.dashboardLabel = ""
      //判断是不是叶子节点决定是否隐藏界面信息
      if (data.type == "group")
        this.isSelectNodeLeaf = false
      else if (data.type != "group" && node.isLeaf)
        this.isSelectNodeLeaf = true
      else if (data.type != "group" && !node.isLeaf)
        this.isSelectNodeLeaf = false

      //浅拷贝
      this.form = data;
      this.roleIds = data.roleIds;
      if(data.id != null && data.id !== '') {
        this.lastForm = data
      }
      this.carouselTabs = [{ index: 0, title: "第1页", type: "page", url: "" }];

      if (this.form.type === 'dashboard' && (!this.form.parameters || !this.form.parameters.props || !this.form.parameters.props.dashboardName)) {
        this.form.parameters = {
          ...this.form.parameters,
          props: {
            dashboardName: null
          }
        }
      }
      if (this.form.type === 'dashboard' && this.form.parameters.props.dashboardName) {
        this.fetchDashboardLabel(this.form.parameters.props.dashboardName)
      }
      if (this.form.title == '') {
        this.form.title = this.form.name
      }
      if (this.form.type === 'carousel') {

        // 相当于get form 的过程
        if (!this.form.parameters.tabs) {
          this.form.parameters.tabs = this.carouselTabs;
        } else {
          this.carouselTabs = this.form.parameters.tabs;
          this.carouselTabs.forEach(item => {
            if (item.value) {
              let leafId = item.value.at(-1);
              if (leafId) {
                leafId = leafId.split("-")[0];
              }
              // 查找leafId 是否在 this.carouselTopoTree 中
              const found = this.findInTree(this.carouselTopoTree, leafId);
              // 仅处理 topo 的逻辑
              if (!found && type === 'topo') {
                // 如果未找到，可能需要处理无效的leafId
                delete item.value;
              }
            }
          });

        }
        if (!this.form.parameters.carouselInterval) {
          this.form.parameters.carouselInterval = 5;
        }

      }

      this.refreshRoleTable();

      this.$nextTick(() => {
        this.$refs.form.clearValidate();
      })
    },
    menuTypeChange(val) {
      if (val === 'dashboard' && (!this.form.parameters || !this.form.parameters.props || !this.form.parameters.props.dashboardName)) {
        this.form.parameters = {
          ...this.form.parameters,
          props: {
            dashboardName: null
          }
        }
      }

      if (val === 'carousel') {
        this.form.parameters = {
          ...this.form.parameters,
          carouselInterval: 5,
          carouselTabs: this.carouselTabs
        }
      }
    },
    newMenu(e, data, node) {
      if (e.stopPropagation) {
        e.stopPropagation()
      } else {
        e.cancelBubble = true
      }
      this.dialogAddVisible = true
      this.tempForm = {
        name: "",
        title: "",
        icon: "",
        flag: "1",
        type: "inner",
        description: "",
        path: "",
        url: "",
        parameters: {},
        children: []
      }
      e.cancelBubble = true
      //将新增的节点的父节点浅拷贝给tempData
      this.tempData = data
    },
    //根据node的name判断是否重复
    nameIsRepeated(node = []) {
      for (let item of node) {
        if (this.tempForm.name == item.name)
          this.isNameRepeated = true
        let parentArr = []
        if (item.children)
          parentArr.push(...item.children)
        if (parentArr && parentArr.length)
          this.nameIsRepeated(parentArr)
      }
      return this.isNameRepeated
    },
    //新增菜单弹窗界面的提交按钮
    dialogAdd() {
      this.$refs.addForm.validate(async (valid) => {
        if (valid) {
          this.isNameRepeated = false
          var numReg = /^[a-zA-Z0-9_]+$/
          var numRe = new RegExp(numReg)
          if (this.tempForm.name != '' && !numRe.test(this.tempForm.name)) {
            this.$message({
              message: '菜单标识必须为英文、下划线或数字',
              type: 'warning',
            });
            return
          }
          if (this.tempForm.name != '' && /^\d/.test(this.tempForm.name)) {
            this.$message({
              message: '菜单标识不能以数字开头',
              type: 'warning',
            })
            return false
          }
          if (this.nameIsRepeated(this.treeData)) {
            this.isNameRepeated = false
            this.$message({
              message: '菜单标识有重复',
              type: 'warning',
            });
            return
          }

          if (this.tempForm.title == '') {
            this.tempForm.title = this.tempForm.name
          }


          const { idList } = await queryAllRolesId({ vm: this });

          this.form = this.tempForm
          this.tempForm.roleIds = idList;
          //确定当前新增的node在树中的具体位置是this.tempData的子节点
          this.tempData.children.push(this.tempForm)
          this.dialogAddVisible = false
          this.toAdd = true
          this.hasNewOrg = true
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.tempForm.name)
            this.unsave = false
          })
        } else {
          return false
        }
      })
    },
    //新增菜单弹窗界面的取消按钮
    dialogDel() {
      this.dialogAddVisible = false
      //显示新建界面且有界面信息栏目
      // this.isSelectNodeLeaf = true
    },
    //下面删除节点的子函数,看看子节点的删除项有没有系统
    checkChsIsSysType(nodeData, checkObj) {
      if (nodeData.flag === '0') {
        checkObj.find = true
        return
      } else if (nodeData.children && nodeData.children.length > 0) {
        for (let ch of nodeData.children.values()) {
          this.checkChsIsSysType(ch, checkObj)
        }
      }
    },
    //右侧菜单树里的删除菜单
    delMenu(e, name, node, data) {
      if (this.form.title == '')
        this.form.title = this.form.name
      e.cancelBubble = true
      const checkObj = { find: false }
      this.checkChsIsSysType(node.data, checkObj)
      if (checkObj.find) {
        this.$message({
          message: '子节点含有“系统”节点，不可删除！',
          type: 'warning'
        });
        return
      }
      Reflect.deleteProperty(this.iconList, this.form.name) // 如果删除失败，无关紧要，最多就是多确认下icon

      this.$refs.tree.remove(data)
      this.getMenuInfo(this.treeData[0])
      this.hasDeleteOrg = true;
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(this.treeData[0].name)
      })
    },
    //对树添加节点，删除节点。树节点的内容区的渲染
    renderContent(h, { node, data, store }) {
      // if(this.form.name == '' && this.form.type != '' && this.toAdd == false)
      //   return false
      return (
        <span class="custom-tree-node">
          <span class="tree-node-label" title={node.label}>{node.label}</span>
          <span class="node-btns">
            {(this.toAdd || this.edite) && node.level < 3 && data.type === 'group' && this.$hasPermission('sso:menu:edit') && <svg-icon icon-class="add" title="新建" style="width: 28px;height: 32px;padding: 4px 2px;" class-name="add" on-click={(e) => this.newMenu(e, data, node)} />}
            {(this.toAdd || this.edite) && data.flag !== '0' && this.$hasPermission('sso:menu:edit') && <svg-icon icon-class="delete" style="width: 28px;height: 32px;padding: 8px 6px;" class-name="delete" on-click={(e) => this.delMenu(e, data.name, node, data)} />}
          </span>
        </span>
      );
    },
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => {
          if (valid) {
            const { form, carouselTabs, roleTypes } = this;
            const {result, message} = validateCarouselTabs({
              form,
              carouselTabs,
              roleTypes,
            });

            if (!result) {
              this.$warn(message);
            }
            valid = result;
          }
          resolve(valid);
        })
      );
    },
    async saveMenu() {
      if (!this.unsave && !this.hasNewOrg && !this.hasDeleteOrg) return;
      const valid = await this.validate();
      if (!valid) return;

      this.$hiteConfirm('保存后，会刷新浏览器，未保存的页面数据将丢失，确认保存吗?', '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$refs.imgSetting.confirm();
        menuService.saveMenu(this.treeData).then(res => {
          if (res.status === 200) {
            this.$success("保存成功");
            location.reload()
          } else
            // this.$message.error(res.message)
            this.$errorTip(res.message)
        })
      }).catch((error) => {
        console.error(`☢️ ~ error:`, error);
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    //wait,外部界面
    toReviewPATH() {
      if (!this.form.path) {
        this.$message({
          message: '请先输入PATH再进行预览',
          type: 'warning'
        });
        return
      }
      this.dialogReviewVisible = true
    },

    //wait，获取分页角色
    getRoles() {
      roleService.queryRole({
        pageNum: this.roleCurrentPage,
        pageSize: this.rolePageSize
      }).then(res => {
        this.roleTableData = res.data.data
        this.roleTotalCount = res.data.total
      })
    },
    //wait,选择仪表盘的部分
    dashBoardRowClick(row) {
    },
    //wait,选择角色的部分
    handleRolesSelect(val) {
      this.selectRoles = val
    },
    //wait,选择仪表盘的部分
    openDashBoard() {
      this.dialogDashBoardVisible = true
    },
    //wait,选择角色的部分
    openRole(row) {
      this.dialogRoleVisible = true
      this.selectRoles = []
      const roleIds = row.roles.map(item => item.id)
      const selectedRoles = this.roleTableData.filter(item => {
        return roleIds.includes(item.id)
      })
      selectedRoles && selectedRoles.forEach(item => {
        this.$refs.roleTable.toggleRowSelection(item, true)
      })
    },
    //wait,选择角色的部分
    roleHandleSizeChange(val) {
      this.rolePageSize = val;
      this.roleCurrentPage = 1;
      this.getRoles()
    },
    //wait,选择角色的部分显示第几页
    roleHandleCurrentChange(val) {
      this.roleCurrentPage = val;
      this.getRoles()
    },
    //wait,选择仪表盘的部分
    confirmDashBoard() {
      const selectedDashBoard = this.$refs.dashBoardTable.getSelection()
      if (selectedDashBoard == null) {
        this.$message({
          message: '请选择仪表盘',
          type: 'warning'
        });
        return
      }
      this.dashboardLabel = selectedDashBoard.label
      this.form.parameters.props.dashboardName = selectedDashBoard.name
      this.dialogDashBoardVisible = false
    },
    //wait,选择角色的部分
    confirmRole() {
      if (this.selectRoles == null || this.selectRoles.length === 0) {
        this.$message({
          message: '请选择角色',
          type: 'warning'
        });
        return
      }
      this.newAuthData.roles = this.selectRoles
      this.dialogRoleVisible = false
      this.$refs.roleTable.clearSelection()
    },
    //新增权限按钮
    createAuth() {
      this.newAuthData = {
        rolesPrivilsSeq: this.rolesPrivilsSeq++,
        roles: [],
        privils: ['running']
      }
      this.form.rolesPrivilsList.push(this.newAuthData)
    },
    rolesPrivilsRowClick(row) {
      this.newAuthData = row
    },
    handleCheckedAuthsChange(val) {
      this.newAuthData.privils = val
    },
    delRoleItem(roles, item) {
      for (const [i, v] of roles.entries()) {
        if (v.id === item.id) {
          roles.splice(i, 1)
          break
        }
      }
    },
    //删除某个权限下有哪些角色拥有这个权限
    delRolesPrivils(row) {
      for (const [i, v] of this.form.rolesPrivilsList.entries()) {
        if (v.rolesPrivilsSeq === row.rolesPrivilsSeq) {
          this.form.rolesPrivilsList.splice(i, 1)
          break
        }
      }
    },
    getDashboardList(config) {
      const model = JSON.parse(JSON.stringify(config));
      model.filters = this.__andFilter(model.filters, this.__newFilter({ column: 'type', comparison: 'EQ', params: 'dashboard', condition: 'AND' }))
      dashboardService.queryDashboardList(model).then(res => {
        if (res.status == 200) {
          this.dashboardPage = res.data.rows
          this.dashboardTableConfig.total = res.data.total
          this.$nextTick(() => {
            const currRow = this.dashboardPage.find(item => item.name === this.form.parameters.props.dashboardName)
            currRow && this.$refs.dashBoardTable.setCurrentRow(currRow)
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    addTabs() {
      const tabs = this.carouselTabs;
      let indexLength = tabs.length;
      let temp = { index: indexLength, title: `第${++indexLength}页`, type: 'page', };
      this.carouselTabs.push(temp);
      // 把数据同步到 form ，就不用考虑后续保存的数据更新
      this.form.parameters.tabs = this.carouselTabs;
      this.unsave = true;
    },

    deleteTab(row, index) {
      this.carouselTabs.splice(index, 1);
    },

    hasSubnetAuth() {
      return this.$store.getters.roles.includes("subnetTopology");
    },

    getCategoryTree() {
      getCategoryTree().then((res) => {
        if (res.data.length > 0) {
          const resortTree = (branch, parentId) => {
            branch.forEach((item, index) => {
              if (item.children && item.children.length > 0) {
                resortTree(item.children, item.id);
              }
              const { id, isLeaf } = item;
              item.value = `${item.id}-${item.isLeaf}`;
              // 相等或者不是拓扑图，均不可选择
              item.disabled = !isLeaf && item.children.length === 0;
            });
          };

          res.data.map((item, index) => {
            if (item.name === "subnet") {
              if (!this.hasSubnetAuth()) {
                // 踢掉没有权限的
                res.data.splice(index, 1);
              }
            }
          });
          resortTree(res.data, 0);

          this.carouselTopoTree = res.data;

          function recombineTree(data) {
            for (let i = 0; i < data.length; i++) {
              if (data[i].children && data[i].children.length === 0) {
                delete data[i].children;
              } else if (data[i].children && data[i].children.length > 0) {
                recombineTree(data[i].children);
              }
            }
          }

          recombineTree(this.carouselTopoTree);
        }
      });
    },
    findItem(data, name) {
      for (let i = 0; i < data.length; i++) {
        if (data[i].name === name) {
          return data[i];
        }
        if (data[i].children && data[i].children.length > 0) {
          const result = this.findItem(data[i].children, name);
          if (result) {
            return result;
          }
        }
      }
      return null;
    },
    /**
     * 在树结构中根据ID查找节点
     * @param {Array} tree - 树结构数据
     * @param {string} id - 要查找的节点ID
     * @returns {Object|null} 找到的节点或null
     */
    findInTree(tree, id) {
      if (!tree || !Array.isArray(tree) || !id) {
        return null;
      }

      for (let i = 0; i < tree.length; i++) {
        const node = tree[i];
        // 检查当前节点的value是否包含指定的ID
        if (node.isLeaf && node.id === Number(id) ) {
          return node;
        }

        // 递归检查子节点
        if (node.children && node.children.length > 0) {
          const found = this.findInTree(node.children, id);
          if (found) {
            return found;
          }
        }
      }

      return null;
    },
    carouselOptionsVisibleChange(visible) {
      const currentName = this.currentLeftMenu.name;
      // 查找carouselOptions里面的name 等于 currentName 的item
      const targetItem = this.findItem(this.carouselOptions, currentName);
      if (targetItem) {
        // 如果找到了对应的项，可以在这里处理
        targetItem.disabled = visible;
      }
    },
    roleChangeHandle(ids, options) {
      if (options.types) {
        this.roleTypes = options.types;
      }
      if (options.list) {
        this.roleIds = options.list.map(item => item.id);
      }
    },
  },
};
