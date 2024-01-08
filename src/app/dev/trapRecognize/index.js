import trapRecognizeService from '@/api/dev/trapRecognizeService.js'

export default {
  name: 'trapRecognize',
  components: {
  },
  data(){
    return {
      trapTreeData: [],
      defaultProps: {
        children: 'children',
        label: 'label',
        disabled: (data, node) => {
          return node.level === 1
        }
      },
      currTreeId: null,
      currTreeNode: null,
      multipleSelection: [],
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_trap_event_change"
        },
        columns:[
          { name: "oid", label: "OID",  width:100},
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "description", label: "描述", width: 150, sortable: false }
        ],
        operation:{
          width: 80,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", act: this.trapRecognizeEdit, hide: true, validate:(row, index)=>{
              return row.flag == "1";
            }},
            {name: "del", label: "删除", icon: "delete", act: this.delTrapRecognize, hide: true, validate:(row, index)=>{
              return row.flag == "1";
            }}
          ]
        },
        sort: { column: 'updatedTime', order: 'desc'},
      },
      operStatusTableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "monitor_trap_event_change"
        },
        columns:[
          { name: "oid", label: "OID",  width:100},
          { label: "状态", type: "nest", sortable: false, nestColumns: [
            { name: "value", label: "值",  width:100},
            { name: "portStatus", label: "端口状态", type: "enum", enum: "port_status", width:100},
          ]},
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "description", label: "描述", width: 150, sortable: false }
        ],
        operation:{
          width: 80,
          actions: [
            {name: "edit", label: "编辑", icon: "edit", act: this.trapRecognizeEdit, hide: true, validate:(row, index)=>{
              return row.flag == "1";
            }},
            {name: "del", label: "删除", icon: "delete", act: this.delTrapRecognize, hide: true, validate:(row, index)=>{
              return row.flag == "1";
            }}
          ]
        },
        sort: { column: 'updatedTime', order: 'desc'},
      },
      page: [],
      showTable: false
    }

  },
  computed: {
  },
  created() {
    this.initTrapTree()
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.tree.setCurrentKey(this.currTreeId);
    })
  },
  methods: {
    loadPage(config){
      let eventType = null
      let eventProperty = null
      if(this.currTreeId != null && this.currTreeId != '') {
        eventType = this.currTreeId.split('#')[0]
        eventProperty = this.currTreeId.split('#')[1]
      }
      config = {...config, eventType, eventProperty}
      trapRecognizeService.queryTrapRecognizeList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.page.forEach(item => {
            if(item.status != null && item.status != '') {
              let statusObj = JSON.parse(item.status)
              item.value = Object.keys(statusObj)[0]
              item.portStatus = Object.values(statusObj)[0]
            }
          })
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    nodeClick(data, node) {
      if(node.level === 1) {
        this.$refs.tree.setCurrentKey(null)
        return
      } else {
        this.$refs.tree.setCurrentKey(data.id);
      }
      this.currTreeId = data.id
      this.currTreeNode = data
      this.tableConfig.pageNum = 1
      this.operStatusTableConfig.pageNum = 1
      this.showTable = false
      this.$nextTick(() => {
        this.showTable = true
      })
    },
    initTrapTree() {
      this.trapTreeData = []
      const dictionaryCache = this.$store.getters.dictionaryInfo
      const trapHandlerOptions = dictionaryCache["monitor_trap_handler"].options
      const trapIdentifyOptions = dictionaryCache["monitor_trap_identify"].options
      let first = false
      for(let handler of trapHandlerOptions) {
        const children = []
        for(let identify of trapIdentifyOptions) {
          const child = {
            label: identify.label,
            name: identify.value,
            id: handler.value + '#' + identify.value
          }
          children.push(child)
          if(!first) {
            first = true
            this.currTreeId = child.id
            this.currTreeNode = child
          }
        }
        this.trapTreeData.push({
          label: handler.label,
          name: handler.value,
          id: handler.value,
          children: children
        })
      }
      this.showTable = true
    },
    addTrapRecognize() {
      let eventType = null
      let eventProperty = null
      if(this.currTreeId != null && this.currTreeId != '') {
        eventType = this.currTreeId.split('#')[0]
        eventProperty = this.currTreeId.split('#')[1]
      }
      this.$toPage({
        name: 'trapRecognizeAdd',
        query: {
          eventType: eventType,
          eventProperty: eventProperty
        }
      });
    },
    trapRecognizeEdit({ id }) {
      this.$toPage({
        name: 'trapRecognizeEdit',
        params: {
          id
        }
      });
    },
    delTrapRecognize({ id }) {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        trapRecognizeService.deleteTrapRecognize(id).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:'+res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })        
        })
      })
    },
    batchDelTrapRecognize() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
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
        trapRecognizeService.deleteTrapRecognize(this.multipleSelection.join(',')).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            this.$errorTip('删除失败:'+res.message);
          }
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })        
        })
      })
    },
    changeType(val, enumValue) {
      if (val.dataType === "number"){
        enumValue = +enumValue;
      } else if (val.dataType === "boolean" && enumValue === "true"){
        enumValue = true;
      }else if (val.dataType === "boolean" && enumValue === "false"){
        enumValue = false;
      }
      return enumValue
    },
  },
};