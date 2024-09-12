import cloudService from '@/api/monitor/cloudService.js';

export default {
  name: 'privateCloud',
  components: {
  },
  computed: {
  },
  data(){
    return {
      multipleSelection: [],
      tableConfig: {
        selectMode: false,
        refresh: {
          topics: "report_template_change"
        },
        columns:[
          { name: "resourceType", label: "资源类型", width:120, sortable: false},
          { name: "cpu", label: "CPU", width:120, sortable: false},
          { name: "mem", label: "内存", width:120, sortable: false},
          { name: "systemDisk", label: "系统盘", width:120, sortable: false},
          { name: "dataDisk", label: "数据盘", width:120, sortable: false},
        ],
      },
      page: [],
      score: '--'
    }

  },
  created() {
    this.getList()
  },
  mounted() {
  },
  methods: {
    getList() {
      cloudService.getCloudData().then(res => {
        if(res.status == 200) {
          const result = res.data
          this.page = []
          this.score = '--'
          if(result) {
            this.page.push({
              resourceType: '总资源',
              cpu: result.cpuTotal != null && result.cpuTotal !== ''? result.cpuTotal + '个': '--',
              mem: result.memTotal != null && result.memTotal !== ''? this.__tFormatNumber({value: result.memTotal, unit: 'MB', divisor: 1024 }): '--',
              systemDisk: result.systemDiskTotal != null && result.systemDiskTotal !== ''? this.__tFormatNumber({value: result.systemDiskTotal, unit: 'MB', divisor: 1024 }): '--',
              dataDisk: result.dataDiskTotal != null && result.dataDiskTotal !== ''? this.__tFormatNumber({value: result.dataDiskTotal, unit: 'MB', divisor: 1024 }): '--'
            })
            this.page.push({
              resourceType: '使用率',
              cpu: result.cpuUsage != null && result.cpuUsage !== ''? parseInt(result.cpuUsage * 10000) / 100 + "%": '--',
              mem: result.memUsage != null && result.memUsage !== ''? parseInt(result.memUsage * 10000) / 100 + "%": '--',
              systemDisk: result.systemDiskUsage != null && result.systemDiskUsage !== ''? parseInt(result.systemDiskUsage * 10000) / 100 + "%": '--',
              dataDisk: result.dataDiskUsage != null && result.dataDiskUsage !== ''? parseInt(result.dataDiskUsage * 10000) / 100 + "%": '--'
            })
            this.score = result.score
          }
        } else {
          this.$errorTip(res.message)
        }
      })
    },
  },
};
