import ipDetectService from '@/api/monitor/ipDetectService.js';

const getInitAddScanData = () => {
  return {
    id: null,
    label: '',
    ipRanges: [],
    skipOnPingFail: true,
    tcpPorts: [80, 8080, 443, 21, 22, 23],
    udpPorts: [161, 162, 69],
    usePing: true,
    useTcpPort: true,
    useUdpPort: false,
    description: '',
  }
}
export default {
  name: 'ipDetect',
  components: {
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "ip_detect_task_change"
        },
        columns: [
          { name: "label", label: "名称", type:"template", width: 100 },
          { name: "description", label: "描述", width: 130},
          { name: "beginTime", label: "上次执行时间", type: Date, width: 180, widthFixed: true },
          { name: "costTime", label: "耗时", type:"template", width:180, widthFixed: true},
          { name: "state", label: "状态", type: "template", enum: 'ip_detect_state', width: 90, widthFixed: true },
        ],
        operation: {
          width: 150,
          actions: [
            {
              label: "查看扫描结果",
              icon: "eye-open",
              validate: (row) => {
                return row.state !== "WAITING";
              },
              act: this.openReviewResultListDialog,
            },
            { label: "下载", icon: "&#xe654;", act: this.downloadScanner, validate: (row, index) => {
                return row.state !== "RUNNING" && row.state !== "WAITING";
              }
            },
            {
              label: "再次执行", icon: "&#xe630;", act: this.openEditDialog, hide: true, validate: (row, index) => {
                return row.state == "SUCCESS" || row.state == "CANCELLED" || row.state == "FAILED";
              }
            },
            {
              label: "终止", icon: "&#xe6a5;", act: this.stop, hide: true, validate: (row, index) => {
                return row.state == "WAITING" || row.state == "RUNNING";
              }
            },
            {
              label: "删除", icon: "delete", act: this.delIpDetect, validate: (row, index) => {
                return row.state == "SUCCESS" || row.state == "CANCELLED" || row.state == "FAILED";
              }
            }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
        total: 0,
      },
      page: [],
      addScanLoading: false,
      dialogAddScanVisible: false,
      addScanForm: getInitAddScanData(),
      addScanRules: {
        label: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        ipRanges: [
          {required: true, message: '不能为空', trigger: 'change'}
        ],
      },
      tcpOptions: [{
        label: 80,
        value: 80
      }, {
        label: 8080,
        value: 8080
      }, {
        label: 443,
        value: 443
      }, {
        label: 21,
        value: 21
      }, {
        label: 22,
        value: 22
      }, {
        label: 23,
        value: 23
      }],
      udpOptions: [{
        label: 161,
        value: 161
      }, {
        label: 162,
        value: 162
      }, {
        label: 69,
        value: 69
      }],
      dialogScanTableVisible: false,
      cost: "",
      progressTopic: "",
      resultListTopic: "",
      scanTableConfig: {
        selectMode: false,
        height: 500,
        columns:[
          { name: "ip", label: "IP", type: 'ip', width: 160, widthFixed: true,},
          { name: "state", label: "状态", type: "template", enum: 'ip_detect_state', width: 100, widthFixed: true },
          { name: "pingState", label: "PING通断", width: 90, widthFixed: true, type: 'template', sortable: false},
          { name: "openTcpPorts", label: "开启的TCP端口", type:"template", width:80, sortable: false },
          { name: "openUdpPorts", label: "开启的UDP端口", type:"template", width:80, sortable: false },
        ],
        sort: { column: 'updatedTime',order: 'desc'}
      },
      scanPage: [],
      dialogScanLoading: false,
      mode: 'add'
    }
  },
  methods: {
    loadPage(config) {
      ipDetectService.queryIpDetectList(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.refreshRunningListCost()
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    refreshTable() {
      this.$refs.table.reloadData();
    },
    batchDelIpDetect() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请选择至少一条记录删除',
          type: 'warning'
        });
        return
      }
      let ids = "";
      for (let o of selection) {
        if (ids == "") {
          ids = o.id;
        } else {
          ids = ids + "," + o.id;
        }
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ipDetectService.deleteIpDetects(ids).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.refreshTable();
          } else {
            this.$errorTip(res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    openEditDialog(row) {
      ipDetectService.getIpDetect(row.id).then(res => {
        if (res.status === 200) {
          this.addScanForm = res.data
          this.tcpOptions = res.data.tcpPorts.map(port => ({
            value: port,
            label: port
          }))
          this.udpOptions = res.data.udpPorts.map(port => ({
            value: port,
            label: port
          }))
          this.dialogAddScanVisible = true
          this.mode = 'edit'
        } else {
          this.$errorTip(res.message);
        }
      })
    },
    delIpDetect(row) {
      if (row.state === 'RUNNING') {
        this.$message({
          message: 'IP扫描正在运行，不能删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ipDetectService.deleteIpDetects(row.id).then(res => {
          if (res.status === 200) {
            this.$deleteInfo(res.data);
            this.refreshTable();
          } else {
            this.$errorTip(res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    downloadScanner({id}) {
      ipDetectService.downloadDetect(id)
    },
    stop({id}) {
      return ipDetectService.cancelDetect(id).then(res => {
        if (res.status === 200) {
          this.$message({
            message: "操作成功",
            type: 'success'
          });
        } else {
          this.$errorTip(res.message);
        }
      })
    },
    getStateColor(state) {
      let color = '#52BC47'
      switch(state) {
        case 'WAITING':
          color = '#30B0C7'
          break;
        case 'RUNNING':
          color = '#F2AE00'
          break;
        case 'SUCCESS':
          color = '#52BC47'
          break;
        case 'CANCELLED':
          color = '#4679FC'
          break;
        case 'FAILED':
          color = '#F84040'
          break;
      }
      return color
    },
    changeTcpPortsOptions(param) {
      if(param != null && param.length > 0) {
        param.forEach(p => {
          const index = this.tcpOptions.findIndex(po => po.value == p)
          if(index < 0) {
            this.tcpOptions.push({
              label: p,
              value: p
            })
          }
        })
      }
    },
    changeUdpPortsOptions(param) {
      if(param != null && param.length > 0) {
        param.forEach(p => {
          const index = this.udpOptions.findIndex(po => po.value == p)
          if(index < 0) {
            this.udpOptions.push({
              label: p,
              value: p
            })
          }
        })
      }
    },
    openAddDialog() {
      this.addScanForm = getInitAddScanData()
      this.dialogAddScanVisible = true
      this.mode = 'add'
    },
    openReviewScannerDialog(row) {
      ipDetectService.getIpDetect(row.id).then(res => {
        if (res.status === 200) {
          this.addScanForm = res.data
          this.tcpOptions = res.data.tcpPorts.map(port => ({
            value: port,
            label: port
          }))
          this.udpOptions = res.data.udpPorts.map(port => ({
            value: port,
            label: port
          }))
          this.dialogAddScanVisible = true
          this.mode = 'review'
        } else {
          this.$errorTip(res.message);
        }
      })
    },
    confirmAddScan() {
      this.$refs.addScanForm.validate(valid => {
        if(valid) {
          this.addScanLoading = true
          ipDetectService.saveIpDetect(this.addScanForm).then(res => {
            if (res.status === 200) {
              // 如果是未开始状态，那么提示后关闭
              if (res.data.state === "WAITING") {
                this.closeAddScanDialog();
                return this.$showResults({
                  title: "提示",
                  msgs: ["已有扫描正在运行，当前扫描处于排队中，请等待"],
                });
              }
              this.addScanForm = res.data

              this.dialogAddScanVisible = false
              this.openScanTableDialog(this.addScanForm.id)

              // 为了防止在socket建立之前扫描结束，所以需要先查询一下当前状态
              this.getIpDetect({ id: this.addScanForm.id });
            } else {
              this.$errorTip(res.message)
            }
          }).finally(() => {
            this.addScanLoading = false
          })
        } else {
          return false
        }
      })
    },
    closeAddScanDialog() {
      this.addScanForm = getInitAddScanData()
      this.scanPage = [];
      this.dialogAddScanVisible = false
      this.dialogScanLoading = false;
    },
    openReviewResultListDialog(row) {
      this.addScanForm = row
      this.openScanTableDialog(this.addScanForm.id)
    },
    openScanTableDialog(taskId) {
      this.progressTopic = 'ip_detect_task_change_' + taskId
      this.resultListTopic = 'ip_detect_result_change_' + taskId
      this.dialogScanTableVisible = true
      this.dialogScanLoading = true;
      this.getScanTableList(taskId)
        .finally(() => {
          this.dialogScanLoading = false;
        })
    },
    closeScanTableDialog() {
      this.dialogScanTableVisible = false
      this.closeAddScanDialog()
    },
    refreshRunningListCost() {
      if(this.page && this.page.length > 0) {
        const now = new Date().getTime()
        this.page.forEach(item => {
          if(item.state === 'RUNNING') {
            item.costTime = now - item.beginTime
          }
        })
      }
    },
    async getIpDetect({ id }) {
      try {
        const res = await ipDetectService.getIpDetect(id);

        if (res.status === 200) {
          this.addScanForm = res.data;
        } else {
          this.$errorTip(res.message);
        }
      } catch(err) {
        this.$errorTip(err.message)
      }
    },
    async refreshCost() {
      if (this.addScanForm.state !== "WAITING") {
        if(this.addScanForm.state === 'RUNNING') {
          this.cost = this.__formatDuration(this.addScanForm.beginTime);
        } else {
          // 在 success 时，如果不存在costTime，那么需要重新获取一次
          if (!this.addScanForm.costTime) {
            await this.getIpDetect({ id: this.addScanForm.id });
          }

          this.cost = this.__formatDiff(this.addScanForm.costTime);
        }
      }
    },
    refreshProgress(data) {
      const list = data[this.progressTopic]
      if(list && list.length > 0) {
        const result = JSON.parse(list[0])
        this.addScanForm.state = result.state
        if(this.addScanForm.state === 'RUNNING') {
          this.getScanTableList(this.addScanForm.id)
        }
      }
    },
    refreshResultList(data) {
      const list = data[this.resultListTopic]
      if(list && list.length > 0) {
        list.forEach(li => {
          const item = JSON.parse(li)
          const row = this.scanPage.find(row => row.ip === item.ip)
          if(row) {
            Object.assign(row, item.data)
            this.addScanForm.progress = item.progress
          }
        })
      }

    },
    format(v) {
      let res = this.__translateByEnum('ip_detect_state', this.addScanForm.state)
      if(this.addScanForm.state != null && this.addScanForm.state != '' && this.addScanForm.state !== "WAITING") {
        this.refreshCost();

        if (this.cost) {
          res = res + " 耗时:" + this.cost;
        }
      }
      return res;
    },
    getScanTableList(taskId) {
      const config = {
        pageNum: 1,
        pageSize: 100000,
      }
      return ipDetectService.getDetectResultList(taskId, config).then(res => {
        if(res.status == 200) {
          this.scanPage = res.data.rows
          this.scanTableConfig.total = res.data.total
        } else {
          this.$error("读取失败", res);
        }
      })
    },
  },
};
