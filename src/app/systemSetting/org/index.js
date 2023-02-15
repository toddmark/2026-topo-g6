import LeftRightTemplate from '@/components/template/left-right-template';
import orgService from '@/api/systemSetting/org/orgService';
import personService from '@/api/systemSetting/person/personService.js';

export default {
    name: "org",
    components: {
      LeftRightTemplate
    },
    watch: {
      filterText(val) {
        this.$refs.tree.filter(val);
      },
    },
    computed: {
    },
    created() {
      this.getData();
    },
    data(){
      return {
        filterText: '',
        treeData: [],
        defaultProps: {
          children: 'children',
          label: 'name'
        },
        form: {
          category: '',
          description: '',
          name: '',
          parentId: -1,
          userId: -1,
          userName: '',
          id: '',
          parentId: '',
        },
        seq: 1,
        edite: false,
        activeNames: ['1'],
        rightId: null,
        menuVisible: false,
        toAdd: false,
        rules: {
          name: [
            { required: true, message: '请输入组织名称', trigger: 'blur' }
          ],
          category: [
            { required: true, message: '请选择组织分类', trigger: 'change' }
          ],
        },
        dialogPersonVisible: false,
        tableConfig: {
          selectMode: "single",
          columns:[
            { name: "name", label: "姓名", width:120}, 
            { name: "gender", label: "性别", type:"enum", enum: "system_sex", width:100}, 
            { name: "departmentId", label: "部门", type: 'orgnav', width:100}, 
            { name: "accountName", label: "账户", width:120}, 
            { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
            { name: "updatedTime", label: "更新时间", type: Date, width:100}
          ],
          sort: { column: 'updatedTime',order: 'desc'},
          stripe: false
        },
        page: [],
        selectedPerson: null
      }

    },
    computed: {
      isReadonly() {
        return !this.toAdd && !this.edite
      }
    },
    methods: {
      getPersonList(config) {
        personService.queryPersonList(config).then(res => {
          if(res.status == 200){
            this.page = res.data.rows
            this.tableConfig.total = res.data.total
          }else{
            this.$message.error(res.message);
          }
        })
      },
      canEditor() {
        this.edite = true
      },
      refreshOrgTree() {
        this.getData()
      },
      getData() {
        orgService.queryOrgTree().then(res => {
          if(res.status === 200) {
            this.treeData = res.data
          } else {
            this.$message.error(res.message);
          }
        })
      },
      getOrgInfo(data) {
        this.toAdd = false
        const id = data.id
        if(typeof data.id !== 'string' || !data.id.startsWith('SEQ_')) {
          orgService.queryOrgInfo(id).then(res => {
            if(res.status === 200) {
              this.form = data
              this.form.category = res.data.category
              this.form.description = res.data.description
              this.form.name = res.data.name
              this.form.parentId = res.data.parentId
              this.form.userId = res.data.userId
              this.form.userName = res.data.userName
              this.form.id = res.data.id
              this.form.parentId = res.data.parentId
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          this.toAdd = true
          this.form = data
        }
      },
      filterNode(value, data) {
        if (!value) return true;
        return data.name.indexOf(value) !== -1;
      },
      contextMenu(event, data) {
        this.menuVisible = true;
        this.rightId = data.id
        let menu = document.querySelector("#menu");
        // menu.style.cssText = "position: fixed; left: " + (MouseEvent.clientX - 10) + 'px' + "; top: " + (MouseEvent.clientY - 25) + 'px; z-index: 999; cursor:pointer;';
        menu.style.left = event.clientX + 20 + 'px'
        menu.style.top = event.clientY + 'px'
        this.$refs.tree.setCurrentKey(data.id);
        document.addEventListener('click', this.closeRightMenu)
      },
      closeRightMenu() {
        this.menuVisible = false;
        document.removeEventListener('click', this.closeRightMenu)
      },
      newOrg(e, data) {
        e.cancelBubble = true
        this.toAdd = true
        if(!data.children) {
          data.children = []
        }
        this.$refs.tree.setCurrentKey()
        this.form = {
          name: '未命名组织' + this.seq++,
          parentId: data.id,
          category: '',
          description: '',
          userId: null,
          userName: '',
          children: [],
          id: 'SEQ_'+this.seq
        }
        data.children.push(this.form)
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.form.id)
        })
      },
      delFlagIds(datas) {
        for(let i = 0; i < datas.length; i++) {
          const data = datas[i]
          if(typeof data.id == 'string' && data.id.startsWith('SEQ_')) {
            data.id = null
          }
          if(typeof data.parentId == 'string' && data.parentId.startsWith('SEQ_')) {
            data.parentId = null
          }
          if(data.children && data.children.length > 0) {
            this.delFlagIds(data.children)
          }
        }
      },
      saveOrgTree() {
        const newTreeData = JSON.parse(JSON.stringify(this.treeData))
        this.delFlagIds(newTreeData)
        orgService.saveOrgTree(newTreeData).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '保存成功',
              type: 'success',
              onClose: () => {
                this.refreshOrgTree()
              }
            });
          } else {
            this.$message.error(res.message);
          } 
        })
      },
      delOrg(e, node, data) {
        e.cancelBubble = true
        if(typeof data.id == 'string' && data.id.startsWith('SEQ_')) {
          if(node.level == 1 && this.treeData.length === 1) {
            this.$message({
              message: '根节点至少要有一个',
              type: 'warning'
            });
            return
          }
          this.$refs.tree.remove(data)
        } else {
          if(node.level == 1 && this.treeData.length === 1) {
            this.$message({
              message: '根节点至少要有一个',
              type: 'warning'
            });
            return
          }
          this.$confirm('确认删除吗?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.$refs.tree.remove(data)
            .catch(() => {
              this.$message({
                type: 'info',
                message: '已取消操作'
              })        
            })
          })
        }
      },
      renderContent(h, { node, data, store }) {
        // console.log('renderContent node, data, store:', node, data, store);
        return (
          <span class="custom-tree-node" on-mouseover={()=>{this.$set(data, 'is_show', true)}}  on-mouseout={()=>{this.$set(data, 'is_show', false)}}>
            <span>{node.label}</span>
            <span class="node-btns" style={{'visibility': data.is_show? 'visible': 'hidden'}}>
              <i class="btn-icon el-icon-circle-plus-outline" on-click={(e) => this.newOrg(e, data)}></i>
              <i class="btn-icon el-icon-remove-outline" on-click={(e) => this.delOrg(e, node, data)}></i>
            </span>
          </span>
        );
      },
      openPersonDialog() {
        this.dialogPersonVisible = true
      },
      confirmAccount() {
        this.selectedPerson = this.$refs.table.getSelection()
        if (this.selectedPerson == null) {
          this.$message({
            message: '请选择人员',
            type: 'warning'
          });
          return
        }
        this.form.userId = this.selectedPerson.id
        this.form.userName = this.selectedPerson.name
        this.dialogPersonVisible = false
        // this.$refs.table.setCurrentRow()
      },
    },
  };