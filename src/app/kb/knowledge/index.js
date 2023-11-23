import service from '@/api/kb/kbKnowledge/kbKnowledgeService';
import kbKnowledgeTree from '@/app/components/kbKnowledgeTree';
import { getArray } from "@/utils/index";

export default {
  name: 'kbKnowledge',
    components: {
      kbKnowledgeTree
    },
    computed: {
      nodeId() {
        return this.config.departmentId && this.config.departmentId.length > 0? this.config.departmentId[0]: null
      }
    },
    activated() {
    },
    created() {
      // this.init();
    },
    data(){
      return {
        // 标记是否初始化请求过
        ifFinishFirstRequest: false,
        // 需要请求的categoryId
        categoryIds: [],
        tableData: [],
        config: {
          departmentId: null,
        },
        rightId: null,
        multipleSelection: [],
        tableConfig: {
          selectMode: "multi",
          refresh: {
            topics: "user_change"
          },
          columns:[
            { name: "name", label: "姓名", width:120, type:"router", router: {name: "konwledgeDetail", params: "id"}}, 
            { name: "gender", label: "性别", type:"enum", enum: "system_sex", width:80}, 
            { name: "departmentId", label: "部门", type: 'template', search: false, width:150},
            { name: "accountName", label: "账户", width:120, type:"router", search: false, router: {name: "accountInfo", params: {paramKey:"id", key:"accountId"}}}, 
            { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
            { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true}],
          operation:{
            actions: [
              {name: "edit", label: "编辑", icon: "edit", permission: "sso:user:edit", act: this.knowledgeEdit},
              {name: "del", label: "删除", icon: "delete", permission: "sso:user:del", act: this.delPerson, validate: (row, index) => {
                return row.flag == "1" && row.accountId !== this.$store.getters.userInfo.id;
              }}
            ]
          },
          sort: { column: 'updatedTime',order: 'desc'},
        },
        page: [],
      }

    },
    methods: {
      getOrgPersons(data, ids) {
        this.categoryIds = ids;
        // 如果不是第一次请求，那么reload table
        if (this.ifFinishFirstRequest) {
          this.$refs.table.reloadData();
        }
        this.ifFinishFirstRequest = true;
      },
      getPersonList(config) {
        if(!config) {
          config = {filters: []}
        }
        config = {...this.config, ...config}
        config = this.setCategoryIds(config, this.categoryIds);
        service.queryPersonList(config).then(res => {
          if(res.status == 200) {
            this.page = res.data.rows
            this.tableConfig.total = res.data.total
          } else {
            this.$message.error(res.message);
          }
        })
      },
      goDetail(id) {
        this.$toPage({
          name: 'konwledgeDetail',
          params: {
            id
          }
        })
      },
      addPerson() {
        this.$toPage({
          name: 'knowledgeAdd',
          params: {
            departmentId: this.config.departmentId && this.config.departmentId.length > 0? this.config.departmentId[0]: -1
          }
        });
      },
      batchDelPerson() {
        let selection = this.$refs.table.getSelection();
        if(selection.length == 0) {
          this.$message({
            message: '请至少选择一条记录，再批量删除',
            type: 'warning'
          });
          return
        }
        selection = selection.filter(sel => sel.accountId !== this.$store.getters.userInfo.id)
        if(selection.length === 0) {
          this.$message({
            message: '没有非登录人账户人员，不能进行删除',
            type: 'warning'
          });
          return
        }
        this.$confirm('确认删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.multipleSelection = selection.map(item => item.id);
          service.deletePersons(this.multipleSelection).then(res => {
            if(res.status === 200) {
              // this.$message({
              //   message: '删除成功',
              //   type: 'success'
              // });
              this.$deleteInfo(res.data);
              this.$refs.orgTree.reload()
              this.$refs.table.reloadData();
            } else {
              this.$message({
                message: '删除失败:'+res.message,
                type: 'error'
              });
            }
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })        
          })
        })
      },
      knowledgeEdit({id}) {
        this.$toPage({
          name: 'knowledgeEdit',
          params: {
            id
          }
        })
      },
      delPerson({id}) {
        this.$confirm('确认删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          service.deletePersons([id]).then(res => {
            if(res.status === 200) {
              // this.$message({
              //   message: '删除成功',
              //   type: 'success'
              // });
              this.$deleteInfo(res.data);
              this.$refs.orgTree.reload()
              this.$refs.table.reloadData();
            } else {
              this.$message({
                message: '删除失败:'+res.message,
                type: 'error'
              });
            }
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            })        
          })
        })
      },
      setCategoryIds(config, ids) {
        ids = getArray(ids);

        if (!ids.length) return config;

        const categoryId = "categoryId";
        const filters = getArray(config.filters);
        const categoryIdColumnIdx = filters.findIndex((item) => item.column === categoryId);
        const hasCategoryIdColumn = categoryIdColumnIdx > -1;
        const params = {
          column: categoryId,
          comparison: "IN",
          condition: "AND",
          params: ids
        };
        
        // 如果原来有categoryId，那么替换
        if (hasCategoryIdColumn) {
          filters.splice(categoryIdColumnIdx, 1, params);
        } else {
          // 否则直接push
          filters.push(params);
        }

        config.filters = filters;

        return config;
      },
      importPerson() {

      },
      exportPerson() {

      },
      freshkbKnowledgeTree() {
        this.$refs.orgTree.reload()
      }
    },
  };