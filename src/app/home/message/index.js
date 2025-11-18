import userService from "@/api/userService";
import * as userMessage from "@/api/requestWrapper/user/messageWrapper";
import alarmService from '@/api/monitor/alarmService.js'
import reportItemsService from '@/api/report/reportItems/reportItemsService.js';
import { levelOrderTraversal } from "@/utils/tree";
import { getObject, getArray } from "@/utils/index";
import { getTreeDataWithCount, getTreeData } from "./util";
import { patchResourceInfo } from "./utils/request";
import { getConfigTableConfig } from "./utils/config";
import { debounce } from "lodash";
import { clearAllMessage } from "./utils/request";

export default {
  components: {
  },
  data() {
    const { treeData } = getTreeData();

    return {
      type: "1",
      alarmConfig: {
        // refresh: {
        //   topics: "notice_message_" + this.$store.getters.userInfo.id,
        // },
        selectMode: "multi",
        columns: [{ name: "content.content", label: "消息内容", search: false, width: 150, sortable: false },
        { name: "title", label: "消息名称", type: "template", className: "router-tool-tip-color", width: 150 },
        { name: "time", label: "消息时间", type: Date, width: 180, widthFixed: true },
        { name: "content.alarmType", label: "消息类型", enum: "monitor_detector_type", type: "enum", search: false, width: 100, widthFixed: true, sortable: false },
        {
          name: "status",
          label: "状态",
          enum: "message_status",
          type: "template",
          width: 70,
          widthFixed: true,
          hidden: () => {
            return this.selectedData.status != null;
          },
        },
        ],
        operation: {
          actions: [
            {
              name: "del",
              label: "删除",
              icon: "&#xe691",
              act: this.del
            },
            {
              name: "read",
              label: "已读",
              icon: "&#xe636",
              act: this.read,
              hide: true,
              validate: (row, index) => {
                return row.status == "2";
              }
            },
          ]
        },
      },
      reportConfig: {
        // refresh: {
        //   topics: "notice_message_" + this.$store.getters.userInfo.id,
        // },
        selectMode: "multi",
        columns: [{ name: "content.content", label: "消息内容", search: false, width: 150, sortable: false },
        { name: "title", label: "消息名称", type: "template", className: "router-tool-tip-color", width: 150 },
        { name: "content.executeTime", label: "执行时间", search: false, type: Date, width: 180, widthFixed: true },
        { name: "content.endTime", label: "结束时间", search: false, type: Date, width: 180, widthFixed: true },
        {
          name: "status",
          label: "状态",
          enum: "message_status",
          type: "template",
          width: 70,
          widthFixed: true,
          hidden: () => {
            return this.selectedData.status != null;
          },
        },
        ],
        operation: {
          actions: [
            {
              name: "del",
              label: "删除",
              icon: "&#xe691",
              act: this.del
            },
            {
              name: "read",
              label: "已读",
              icon: "&#xe636",
              act: this.read,
              hide: true,
              validate: (row, index) => {
                return row.status == "2";
              }
            },
          ]
        },
      },
      configTableConfig: getConfigTableConfig({ vm: this }),
      page: [],
      treeData,
      isReadingAll: false, // 是否正在处理全部已读
      // 当前选中节点的数据
      selectedData: treeData[0],
      showTable: false,
      // 请求锁
      requestId: "",
      // 请求是否正在loading
      ifPageLoading: false,
    };
  },
  computed: {
    ifSelectReport() {
      return this.selectedData.type == 2;
    },
    ifSelectConfig() {
      return this.selectedData.type == 3;
    },
    ifShowReadBtn() {
      return this.selectedData.status != 1;
    },
    tableConfig() {
      const tableConfigMap = {
        "1": this.alarmConfig,
        "2": this.reportConfig,
        "3": this.configTableConfig,
      };
      const tableConfig = tableConfigMap[this.selectedData.type];

      return tableConfig;
    },
    topic() {
      return `notice_message_${this.$store.getters.userInfo.id}`;
    },
  },
  created() {
    this.changeRefreshData({ add: true });
  },
  mounted() {
    const { type = this.selectedData.type, status = this.selectedData.status } =
      this.$route.params;
    let target = this.selectedData;

    levelOrderTraversal({
      root: this.treeData,
      cb: ({ node }) => {
        if (node.type === type && node.status === status) {
          target = node;
          return true;
        }
      },
    });

    this.handleNodeClick(target);
  },
  beforeDestroy() {
    this.changeRefreshData({ remove: true });
  },
  methods: {
    typeClick(type) {
      this.type = type;
    },
    loadPage(config) {
      this.ifPageLoading = true;

      // 闭包存储
      const requestId = Date.now();
      this.requestId = requestId;

      let params = JSON.parse(JSON.stringify(config));
      params.type = this.selectedData.type;
      params.status = this.selectedData.status;
      userService
        .pageMessage(params)
        .then(async (res) => {
          // requestId 不等于 this.requestId，说明不是最新的请求，那么不执行后续代码
          if (requestId !== this.requestId) {
            return;
          }

          this.ifPageLoading = false;

          if (res.status == 200) {
            for (let row of res.data.rows) {
              let content = {};
              try {
                content = JSON.parse(row.content);
              } catch (ex) {
                console.log(ex);
              }
              row.content = content;
            }

            const ifConfigUpdate = params.type == 3;

            if (ifConfigUpdate) {
              res.data.rows = await patchResourceInfo(res.data.rows);
            }

            this.page = res.data.rows;
            const { type } = this.selectedData;
            const ifAlarmType = type == "1";
            const ifReportType = type == "2";
            const ifConfigType = type == "3";

            if (ifAlarmType) {
              this.alarmConfig.total = res.data.total;
            } else if (ifReportType) {
              this.reportConfig.total = res.data.total;
            } else if (ifConfigType) {
              this.configTableConfig.total = res.data.total;
            }

            return this.refreshCount();
          } else {
            // this.$message.error("读取消息失败：" + res.message);
            this.$errorTip("读取消息失败：" + res.message);
            console.log(res);
          }
        })
        .catch((err) => {
          this.ifPageLoading = false;
          console.log(err);
        });
    },
    async readAll() {
      const { action } = await this.$commonHiteConfirm({ text: "确认全部已读吗?" });
      if (action === "cancel") return;

      const { type } = this.selectedData;

      this.isReadingAll = true;
      userMessage.readAllMessage({ type }).then(res => {
        if (res.status == 200) {
          this.$success("正在全部标记已读中，稍后完成");
        } else {
          // this.$message.error("全部已读失败：" + res.message);
          this.$errorTip("全部已读失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      }).finally(() => {
        this.isReadingAll = false;
      });
    },
    async clearAllMessage() {
      const { action } = await this.$commonHiteConfirm({ text: "确认清空吗?" });
      if (action === "cancel") return;

      const { type, status } = this.selectedData;
      const reqData = { type };

      if (this.__isNotEmpty(status)) {
        reqData.status = status;
      }

      const { success, message } = await clearAllMessage(reqData);

      if (success) {
        this.$success("正在清空中，稍后完成");
        this.$refs.table.reloadData();
      } else {
        this.$errorTip("清空失败：" + message);
      }
    },
    batchRead() {
      const selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条数据，再进行已读操作",
          type: "warning",
        });

        return;
      }

      const ids = selection.map((item) => item.id).join(",");

      userMessage.readMessage(ids).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
        } else {
          // this.$message.error("已读失败：" + res.message);
          this.$errorTip("已读失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    read({id}) {
      userMessage.readMessage(id).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
        } else {
          // this.$message.error("已读失败：" + res.message);
          this.$errorTip("已读失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    del({id}) {
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        userService.delMessage([id]).then(res => {
          if(res.status === 200) {
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip('删除失败:'+res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    batchDel() {
      let selection = this.$refs.table.getSelection();
      if(selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        userService.delMessage(this.multipleSelection).then(res => {
          if(res.status === 200) {
            // this.$message({
            //   message: '删除成功',
            //   type: 'success'
            // });
            this.$deleteInfo(res.data);
            this.$refs.table.reloadData();
          } else {
            // this.$message({
            //   message: '删除失败:'+res.message,
            //   type: 'error'
            // });
            this.$errorTip('删除失败:'+res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    readAndGoDetail(row) {
      alarmService.getAlarm(row.messageId).then(res => {
        if (res.status == 200) {
          if(!res.data) {
            this.$errorTip("消息已删除");
            return
          }
          userMessage.readMessage(row.id).then(res => {
            if (res.status == 200) {
                this.show = false;
                this.$toPage({ name: "alarmDetail", params: { id: row.messageId } });
            } else {
              // this.$message.error("已读消息失败：" + res.message);
              this.$errorTip("已读消息失败：" + res.message);
              console.log(res);
            }
          }).catch(err => {
            console.log(err);
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    async clickResourceLabel(row) {
      const { resourceId, metaClass } = row.content;

      const formName = this.__getMetaForm(metaClass, "RESOURCE", "config");

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: resourceId,
      });

      if (resourceStatus === "exist") {
        userMessage.readMessage(row.id).then(res => {
          if (res.status == 200) {
              this.show = false;
              this.$toPage({
                name: "resourceView",
                params: {
                  meta: metaClass,
                  id: resourceId,
                },
              });
          } else {
            // this.$message.error("已读消息失败：" + res.message);
            this.$errorTip("已读消息失败：" + res.message);
            console.log(res);
          }
        }).catch(err => {
          console.log(err);
        })
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    clickReportTitle(row) {
      reportItemsService.queryReportItemsById(row.messageId).then(res => {
        if (res.status == 200) {
          if(!res.data) {
            this.$errorTip("消息已删除");
            return
          }
          userMessage.readMessage(row.id).then(res => {
            if (res.status == 200) {
              this.show = false;
              this.$toPage({name: 'reportItemsDetail', params:{id: row.messageId}})
            } else {
              // this.$message.error("已读消息失败：" + res.message);
              this.$errorTip("已读消息失败：" + res.message);
              console.log(res);
            }
          }).catch(err => {
            console.log(err);
          })
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    getStatusColor(status) {
      if (status == "2") {
        return "#F84040"
      } else {
        return ""
      }
    },
    handleNodeClick(data) {
      this.alarmConfig.pageNum = 1;
      this.selectedData = data;

      this.showTable = false;
      this.$nextTick(() => {
        this.showTable = true;
      });
    },
    refreshCount() {
      return getTreeDataWithCount().then(({ treeData }) => {
        this.treeData = treeData;
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.selectedData.id); // 默认选中
        });
      });
    },
    changeRefreshData({ add = false, remove = false } = {}) {
      if (add) {
        // 定时等待消息处理完成后，刷新数据
        this.refreshData = debounce(
          (msg) => {
            msg = getObject(msg);
            const msgList = getArray(msg[this.topic]);
            const config = getObject(msgList[0]);

            if (Number(this.selectedData.type) === Number(config.type)) {
              this.$refs.table?.reloadData();
            } else {
              this.refreshCount();
            }
          },
          5000,
          { leading: true, trailing: true }
        );
      }

      if (remove) {
        this.refreshData?.cancel();
        this.refreshData = null;
      }
    },
    renderContent(h, { node, data }) {
      return (
        <div class="custom-tree-node">
          <div class="label-icon">
            <span>
              {data.label}<span> ({data.count})</span>
            </span>
          </div>
        </div>
      );
    },
  },
};
