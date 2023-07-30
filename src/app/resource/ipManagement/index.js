import ipManagementService from '@/api/ip/ipManagementService.js';

export default {
  name: 'ipManagement',
  components: {
  },
  computed: {
  },
  data(){
    return {
      config: {
        partitionId: null
      },
      tableConfig: {
        selectMode: false,
        refresh: {
          topics: "ip_data_change"
        },
        columns:[
          { name: "ip", label: "IP", width:120, type:"router", router: {name: "ipManagementDetail", params: "ip", query: 'linkId'}}, 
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
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      page: [],
      multipleSelection: []
    }
  },
  created() {
  },
  methods: {
    queryIpList(config) {
      config = {...this.config, ...config}
      ipManagementService.queryIpList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$message.error(res.message);
        }
      })
    }
  },
};