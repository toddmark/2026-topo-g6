import ipManagementService from '@/api/ip/ipManagementService.js';
import ipDesignService from '@/api/ip/ipDesignService.js';
import LeftRightTemplate from '@/components/template/left-right-template';

export default {
  name: 'ipDesign',
  components: {
    LeftRightTemplate
  },
  computed: {
  },
  data(){
    return {
      filterText: '',
      root: "",
      activeId: null,
      ipRange: null,
      tableConfig: {
        selectMode: false,
        refresh: {
          topics: "ip_data_change"
        },
        columns:[
          { name: "ip", label: "IP", width:120, type:"router", router: {name: "ipDesignDetail", params: "id"}}, 
          { name: "mac", label: "MAC地址", width:120},
          { name: "resourceName", label: "所属资源", width:120, type:"router", },
          { name: "resourceClass", label: "资源类型", width:120, type:"meta", metaTemplate: 'resource'},
          { name: "portName", label: "端口", width:60},
          { name: "portStatus", label: "端口状态", type:"template", width:60}, 
          { name: "connectedTo.resourceId", label: "上联设备", width:160, type:"template", },
          { name: "connectedTo.portName", label: "上联设备端口", width:120},
          { name: "connectedTo.portStatus", label: "上联设备端口状态", type:"template", width:130}, 
          { name: "updatedTime", label: "最近更新时间", type: Date, width:120},
        ],
        operation:{
          width: 150,
          actions: [
            {name: "ip", label: "IP", permission: "monitor:componentType:edit", isPermission: false, act: this.createIP, hide: true, validate:(row, index)=>{
              return this.activeId === -1;
            }},
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
      multipleSelection: [],
      ipDesign: [],
      ipDesignCopy: [],
      unusedIpsCount: 0,
      ip1: undefined,
      ip2: undefined,
      ip3: undefined,
      ip4: undefined,
      ip5: undefined,
      ipDesignVisible: false,
      ipDesignForm: {
        ipRangeStart: '',
        ipRangeEnd: ''
      },
      ipDesignRules: {
      },
      unusedIpsVisible: false,
      unusedIpsTableConfig: {
        selectMode: false,
        refresh: {
          topics: ""
        },
        columns:[
          { name: "ip", label: "IP", width:120, type:"router", router: {name: "ipDesignDetail", params: "name"}}, 
        ],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      unusedIpsPage: [],
      config: {
        ipRange: '-1'
      }
    }
  },
  watch: {
    filterText(val) {
      if(val != null && val != '') {
        this.ipDesignCopy = []
        this.ipDesign && this.ipDesign.length > 0 && this.ipDesign.forEach(item => {
          if(item.ipRange.includes(val)) {
            this.ipDesignCopy.push(item)
          }
        })
      } else {
        this.ipDesignCopy = JSON.parse(JSON.stringify(this.ipDesign))
      }
    },
  },
  created() {
    this.init()
  },
  methods: {
    init() {
      this.getIpDesignList().then(() => {
        if(this.ipDesign && this.ipDesign.length > 0) {
          this.activeId = this.ipDesign[0].id
          this.config.ipRange = this.ipDesign[0].ipRange
          this.getIpDesign()
        } else {
          this.activeId = -1
          this.config.ipRange = '-1'
        }
        this.$refs.table.reloadData()
      })
    },
    queryIpList(config) {
      if(!config) {
        config = {filters: []}
      }
      config = {...this.config, ...config}
      ipManagementService.queryIpList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getIpDesignList() {
      return ipDesignService.queryIpDesignList().then(res => {
        if(res.status == 200) {
          this.ipDesign = res.data
          if(this.filterText != null && this.filterText != '') {
            this.ipDesignCopy = []
            this.ipDesign && this.ipDesign.length > 0 && this.ipDesign.forEach(item => {
              if(item.ipRange.includes(this.filterText)) {
                this.ipDesignCopy.push(item)
              }
            })
          } else {
            this.ipDesignCopy = JSON.parse(JSON.stringify(this.ipDesign))
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    getIpDesign() {
      ipDesignService.getIpDesign(this.activeId).then(res => {
        if(res.status == 200) {
          this.unusedIpsCount = res.data.unUseCount
          this.unusedIpsPage = res.data.unUseList
        } else {
          this.$message.error(res.message);
        }
      })
    },
    handleItem(id, ipRange) {
      this.activeId = id
      this.ipRange = ipRange
      this.config.ipRange = this.ipRange
      this.$refs.table.reloadData()
      this.getIpDesign()
    },
    delIpDesign(item) {
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {    
        ipDesignService.deleteIpDesign(item.id).then(res => {
          if(res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            this.getIpDesignList().then(() => {
              if(this.activeId === item.id) {
                if(this.ipDesign && this.ipDesign.length > 0) {
                  this.activeId = this.ipDesign[0].id
                  this.getIpDesign()
                } else {
                  this.activeId = -1
                }
              }
            })
          } else {
            this.$message({
              message: '删除失败:'+res.message,
              type: 'error'
            });
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })        
      })
    },
    createIP(params) {
      if(!params) {
        this.ipDesignForm.ipRangeStart = undefined
        this.ipDesignForm.ipRangeEnd = undefined
      } else {
        this.ipDesignForm.ipRangeStart = params.ip
        this.ipDesignForm.ipRangeEnd = undefined
      }
      const ipRanges = this.ipDesignForm.ipRangeStart? this.ipDesignForm.ipRangeStart.split('.'): [undefined, undefined, undefined, undefined]
      this.ip1 = ipRanges[0]
      this.ip2 = ipRanges[1]
      this.ip3 = ipRanges[2]
      this.ip4 = ipRanges[3]
      this.ip5 = this.ipDesignForm.ipRangeEnd
      this.ipDesignVisible = true
    },
    focusValid(e, num) {
      const inv = e.target.value
      if(num === 1) {
        if(inv != undefined && inv >= 100) {
          this.$refs.ip2.focus()
        }
      } else if(num === 2) {
        if(inv != undefined && inv >= 100) {
          this.$refs.ip3.focus()
        }
      } else if(num === 3) {
        if(inv != undefined && inv >= 100) {
          this.$refs.ip4.focus()
        }
      } else if(num === 4) {
        if(inv != undefined && inv >= 100) {
          this.$refs.ip5.focus()
        }
      } else if(num === 5) {
        if(inv != undefined && inv >= 100) {
          this.$refs.ip5.$refs.input.blur()
        }
      }
    },
    confirmIpDesign() {
      this.ipDesignForm.ipRangeStart = (this.ip1 || this.ip2 || this.ip3 || this.ip4)? this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4: ''
      this.ipDesignForm.ipRangeEnd = this.ip5
      ipDesignService.addIpDesign({
        ipRange: this.ipDesignForm.ipRangeStart + '/' + this.ipDesignForm.ipRangeEnd
      }).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '保存成功',
            type: 'success'
          });
          this.ipDesignVisible = false
          this.getIpDesignList()
        } else {
          this.$message.error(res.message);
        }
      })
    },
    showUnusedIps() {
      if(unusedIpsCount <= 0) {
        return
      }
      this.unusedIpsVisible = true
    },
    refreshIpDesignList() {
      this.getIpDesignList().then(() => {
        if(this.activeId !== -1 && this.ipDesign && this.ipDesign.length > 0) {
          const index = this.ipDesign.findIndex(item => item.id === this.activeId)
          if(index <= 0) { // 找不到id等于activeId，说明此规划被删了
            this.activeId = this.ipDesign[0].id
            this.config.ipRange = this.ipDesign[0].ipRange
            this.getIpDesign()
            this.$refs.table.reloadData()
          }
        } else if(this.activeId !== -1 && (!this.ipDesign || this.ipDesign.length === 0)) {
          this.activeId = -1
          this.config.ipRange = '-1'
          this.$refs.table.reloadData()
        }
      })
    }
  },
};