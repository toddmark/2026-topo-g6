import ipManagementService from '@/api/ip/ipManagementService.js';
import ipDesignService from '@/api/ip/ipDesignService.js';

export default {
  name: 'ipDesign',
  components: {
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
          { name: "ip", label: "IP", width:120, type:"router", dataType:"IP", router: {name: "ipDesignDetail", params: "ip", query: 'linkId'}}, 
          { name: "mac", label: "MAC地址", width:120},
          { name: "resourceName", label: "所属资源", width:120, type:"router", router: {name: "resourceShow", params: [{ paramKey: 'meta',  key: "resourceClass"} , {template: "resource"}, { paramKey: 'id', key: "resourceId"}]}},
          { name: "resourceClass", label: "资源类型", width:120, type:"meta", metaTemplate: 'resource'},
          { name: "portName", label: "端口", width:60, search: false},
          { name: "portStatus", label: "端口状态", type:"template", width:90, search: false}, 
          { name: "connectedTo.resourceId", label: "上联设备", width:160, type:"template", search: false},
          { name: "connectedTo.portName", label: "上联设备端口", width:120, search: false},
          { name: "connectedTo.portStatus", label: "上联设备端口状态", type:"template", width:130, search: false}, 
          { name: "updatedTime", label: "最近更新时间", type: Date, width:180, widthFixed: true, search: false},
        ],
        operation:{
          width: 55,
          actions: [
            {name: "ip", label: "IP", icon: 'icon-ip', act: this.createIP, hide: true, validate:(row, index)=>{
              return this.activeId === -1;
            }},
          ]
        },
        sort: { column: 'updatedTime',order: 'desc'},
      },
      page: [],
      multipleSelection: [],
      ipDesign: [],
      ipDesignCopy: [],
      unusedIpsCount: 0,
      ip1: '',
      ip2: '',
      ip3: '',
      ip4: '',
      ip5: '',
      ipDesignVisible: false,
      ipDesignForm: {
        // ipRangeStart: '',
        // ipRangeEnd: ''
        range: ""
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
          { name: "ip", label: "IP", type: 'ip', width:120 }, 
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      unusedIpsPage: [],
      config: {
        ipRange: '-1',
        partitionId: null
      },
      designConfig: {
        partitionId: null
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
          this.config.partitionId = this.ipDesign[0].id
          this.getIpDesign()
        } else {
          this.activeId = -1
          this.config.ipRange = '-1'
          this.config.partitionId = -1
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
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
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getIpDesign() {
      ipDesignService.getIpDesign({
        partitionId: this.config.partitionId,
      }).then(res => {
        if(res.status == 200) {
          this.unusedIpsCount = res.data.total
          this.unusedIpsPage = res.data.rows
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getUnusedIpsPage(config) {
      config = {...this.config, ...config}
      ipDesignService.getIpDesign(config).then(res => {
        if(res.status == 200) {
          this.unusedIpsCount = res.data.total
          this.unusedIpsPage = res.data.rows.map(item => ({
            ip: item
          }))
          this.unusedIpsTableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    handleItem(id, ipRange) {
      this.activeId = id
      this.ipRange = ipRange
      this.config.ipRange = this.ipRange
      this.config.partitionId = id
      this.tableConfig.pageNum = 1
      this.getIpDesign()
      this.$refs.table.reloadData()
    },
    delIpDesign(item) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {    
        ipDesignService.deleteIpDesign(item.id).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.getIpDesignList().then(() => {
              if(this.activeId === item.id) {
                if(this.ipDesign && this.ipDesign.length > 0) {
                  this.activeId = this.ipDesign[0].id
                  this.config.ipRange = this.ipDesign[0].ipRange
                  this.config.partitionId = this.ipDesign[0].id
                  this.getIpDesign()
                  this.$refs.table.reloadData()
                } else {
                  this.activeId = -1
                  this.config.ipRange = '-1'
                  this.config.partitionId = -1
                  this.$refs.table.reloadData()
                }
              }
            })
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip("删除失败:" + res.message);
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
        // this.ipDesignForm.ipRangeStart = ''
        // this.ipDesignForm.ipRangeEnd = ''
        this.ipDesignForm.range = ''
      } else {
        // this.ipDesignForm.ipRangeStart = params.ip
        // this.ipDesignForm.ipRangeEnd = ''
        this.ipDesignForm.range = params.ip + "/24";
      }
      // const ipRanges = this.ipDesignForm.ipRangeStart? this.ipDesignForm.ipRangeStart.split('.'): []
      // this.ip1 = ipRanges[0]||''
      // this.ip2 = ipRanges[1]||''
      // this.ip3 = ipRanges[2]||''
      // this.ip4 = ipRanges[3]||''
      // this.ip5 = this.ipDesignForm.ipRangeEnd
      this.ipDesignVisible = true
    },
    focusValid(e, num) {
      e.target.value = e.target.value.replace(/[^\d]/g,'')
      if(parseInt(e.target.value) > 255) {
        e.target.value = '255'
      }
      if(num === 1 && parseInt(e.target.value) <= 0) {
        e.target.value = '1'
      } else if(num === 5 && parseInt(e.target.value) > 32) {
        e.target.value = '32'
      }
      if(e.key == '.') {
        if(e.target.value != undefined && e.target.value != null && e.target.value != '') {
          if(num === 1) {
            this.$refs.ip2.focus()
          } else if(num === 2) {
            this.$refs.ip3.focus()
          } else if(num === 3) {
            this.$refs.ip4.focus()
          } else if(num === 4) {
            this.$refs.ip5.focus()
          } else if(num === 5) {
            this.$refs.ip5.blur()
          }
        }
        return
      }
      if(e.target.value != undefined && e.target.value != null && e.target.value != '') {
        const inv = parseInt(e.target.value)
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
            this.$refs.ip5.blur()
          }
        }
      }
      if(num === 1) {
        this.ip1 = e.target.value
      } else if(num === 2) {
        this.ip2 = e.target.value
      } else if(num === 3) {
        this.ip3 = e.target.value
      } else if(num === 4) {
        this.ip4 = e.target.value
      } else if(num === 5) {
        this.ip5 = e.target.value
      }
    },
    confirmIpDesign(close) {
      // if(this.ip1 == null || this.ip1 == '' || this.ip2 == null || this.ip2 == '' || this.ip3 == null || this.ip3 == '' 
      //   || this.ip4 == null || this.ip4 == '' || this.ip5 == null || this.ip5 == ''
      // ) {
      //   this.$message({
      //     message: '请输入完整的IP规划！',
      //     type: 'warning'
      //   });
      //   return
      // }
      // this.ipDesignForm.ipRangeStart = (this.ip1 || this.ip2 || this.ip3 || this.ip4)? this.ip1 + '.' + this.ip2 + '.' + this.ip3 + '.' + this.ip4: ''
      // this.ipDesignForm.ipRangeEnd = this.ip5
      ipDesignService.addIpDesign({
        ipRange: this.ipDesignForm.range
      }).then(res => {
        if(res.status === 200) {
          this.$message({
            message: '保存成功',
            type: 'success'
          });
          close && (this.ipDesignVisible = false)
          this.ipDesignForm.range = ''
          this.getIpDesignList()
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    showUnusedIps() {
      if(this.unusedIpsCount <= 0) {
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
            this.config.partitionId = this.ipDesign[0].id
            this.getIpDesign()
            this.$refs.table.reloadData()
          }
        } else if(this.activeId !== -1 && (!this.ipDesign || this.ipDesign.length === 0)) {
          this.activeId = -1
          this.config.ipRange = '-1'
          this.config.partitionId = -1
          this.$refs.table.reloadData()
        }
      })
    }
  },
};