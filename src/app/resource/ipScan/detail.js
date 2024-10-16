import * as ipScanService from "@/api/ip/ipScanService.js";
import { getArray } from "@/utils/index";

export default {
  data() {
    return {
      form: {
        label: "",
        progress: 0,
        startTime: "",
        endTime: "",
      },
      cost: "",
      tableConfig: {
        selectMode: "multi",
        columns: [
          {
            name: "arrow",
            label: "",
            type: "expand",
            sortable: false,
            width: 50,
          },
          {
            name: "ip",
            label: "IP地址",
            type: "router",
            dataType: "IP", width: 150, widthFixed: true,
            router: {
              name: "ipManagementDetail",
              params: "ip",
              query: "linkId",
            },
          },
          { name: "mac", label: "MAC地址" },
          {
            name: "type",
            label: "类型",
            type: "enum",
            enum: "arp_type",
            width: 130,
            search: false,
          },
          {
            name: "status",
            label: "状态",
            type: "template",
            width: 90,
            search: false,
          },
        ],
        operation: {
          actions: [
            {
              name: "moveOut",
              label: "加入白名单",
              icon: "&#xe6a1",
              act: this.handleMoveOutIconClick,
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      childTableConfig: {
        selectMode: false,
        columns: [
          { name: "ip", label: "所连IP", widthFixed: true },
          { name: "resourceLabel", label: "设备", widthFixed: true },
          { name: "portName", label: "端口", widthFixed: true },
        ],
      },
      page: [],
    };
  },
  created() {
    this.queryScanRecordById();
  },
  methods: {
    // 查询基本信息
    queryScanRecordById() {
      const { id } = this.$route.params;
      const params = { id };

      ipScanService
        .queryScanRecordById(params)
        .then((res) => {
          if (res.status == 200) {
            res.data.param.visible = false;
            this.form = res.data;
            if (this.form.status != "processing") {
              this.cost = this.__formatDuration(
                this.form.startTime,
                this.form.endTime
              );
            }
          } else {
            this.$error("读取失败", res);
          }
        })
        .catch((err) => {
          this.$error("读取失败", err);
        });
    },
    // 查询扫描信息
    queryScanResultById(config) {
      config = { ...this.config, ...config, id: this.$route.params.id };

      ipScanService.queryScanResultById(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    goBack() {
      this.$toPage("ipScan", true);
    },
    stop() {
      this.$hiteConfirm("确认终止扫描吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          ipScanService
            .stop(this.$route.params.id)
            .then((res) => {
              if (res.status == 200) {
                this.refresh();
                this.$success("终止成功");
              } else {
                this.$error("终止失败", res);
              }
            })
            .catch((err) => {
              this.$error("终止失败", err);
            });
        })
        .catch(() => {});
    },
    cover() {
      this.$hiteConfirm("确认覆盖吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          ipScanService
            .importRecord({ recordId: this.$route.params.id, params: { full: true } })
            .then((res) => {
              if (res.status === 200) {
                this.$message({
                  message: "成功",
                  type: "success",
                });
                this.refresh();
              } else {
                this.$errorTip(res.message);
              }
            });
        })
        .catch(() => {});
    },
    moveAllToWhiteList() {
      this.$hiteConfirm("确认全部加入白名单吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          ipScanService
            .addAllToWhiteList({
              recordId: this.$route.params.id,
              full: true,
            })
            .then((res) => {
              if (res.status === 200) {
                this.$message({
                  message: "成功",
                  type: "success",
                });
                this.refresh();
              } else {
                this.$errorTip(res.message);
              }
            });
        })
        .catch(() => {});
    },
    async addManagerWhiteList({ ifShowConfirm = true, data }) {
      try {
        if (ifShowConfirm) {
          await this.$hiteConfirm("确认加入白名单吗?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          });
        }

        // const ids = data.ids.map((numId) => String(numId));

        ipScanService.addManagerWhiteList(data).then((res) => {
          if (res.status === 200) {
            this.$message({
              message: "成功",
              type: "success",
            });
            this.$refs.scanInfoTable.reloadData();
          } else {
            this.$errorTip(res.message);
          }
        });
      } catch {}
    },
    handleMoveOutIconClick(row) {
      this.addManagerWhiteList({ data: [row.ip] });
    },
    moveToWhiteList() {
      const selection = this.$refs.scanInfoTable.getSelection();

      if (selection.length == 0) {
        return;
      }

      const ipList = selection.map((item) => item.ip);

      this.addManagerWhiteList({ data: ipList });
    },
    getChildTablePage(expand) {
      let memberList = getArray(expand.row.memberList);

      memberList = memberList.map((item) => {
        item = JSON.parse(JSON.stringify(item));

        switch (item.type) {
          case "sampling":
            item.name = "指标采集";
            break;
          case "trap":
            item.name = "Trap采集";
            break;
          case "syslog":
            item.name = "Syslog采集";
            break;
        }

        item._parentRow = expand.row;

        return item;
      });

      return memberList;
    },
    format(v) {
      let res = "";
      const { status } = this.form;
      if (status == "processing") {
        res = "进行中";
      } else if (status == "interrupted") {
        res = "中断";
      } else if (status == "failed") {
        res = "失败";
      } else if (status == "succeed") {
        res = "成功";
      }
      this.refreshCost();
      res = res + " 耗时:" + this.cost;
      return res;
    },
    refresh() {
      this.queryScanRecordById();
      this.$refs.scanInfoTable.reloadData();
      if (this.form.status == "processing") {
        this.cost = this.__formatDuration(this.form.startTime);
      }
    },
    refreshCost() {
      if (this.form.status == "processing") {
        this.cost = this.__formatDuration(this.form.startTime);
      }
    },
  },
};
