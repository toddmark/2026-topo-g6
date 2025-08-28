import resourceService from '@/api/cmdb/resourceService.js';
import credentialService from '@/api/monitor/credentialService.js';
import toolService from '@/api/operation/toolService.js';
import Pagination from "@/utils/pagination";
import { getObject } from "@/utils/index";

export default {
  components: {},
  props: {
    credential: {
      require: true
    },
    meta: {
      type: String,
      require: true
    },
    conditions: {}
  },
  data() {
    return {
      current: "hit",
      page: [],
      hitConfig: {
        selectMode: "multi",
        columns: [{name: "label", label: "资源名称", sortable: false, width: 200},
          {name: "metaClass", label: "资源类型", sortable: false, width: 100, type: "meta"},
          {name: "ip", label: "IP地址",  width: 150, type:"IP", widthFixed: true},
          {name: "crdt", label: "访问凭据", sortable: false, type: "template", width: 280, widthFixed: false, search: false}],
        sort: {column: 'updatedTime', order: 'desc'},
        operation: {
          actions: [
            {
              name: "setThis",
              label: "使用本凭据替换当前使用凭据",
              icon: "&#xe6aa;",
              hide: true,
              validate: this.canSetCredential,
              act: (row, index) => {
                this.setCredential(row.id).then(() => {
                  this.$success("替换完成")
                }).catch(message => {
                  this.$error("替换失败:" + message)
                }).finally(() => {
                  this.refresh();
                })
              }
            },
            {
              name: "reconnect", label: "重连", icon: "el-icon-link", hide: true, validate: (row, index) => {
                let cre = this.map[row.id];
                if (cre == null) {
                  return false;
                } else if (cre.credentialId !== this.credential.id || cre.status == 1) {
                  return false;
                } else {
                  return true;
                }
              }, act: (row, index) => {
                this.openReconnect(row);
              }
            }]
        },
        maxHeight: 500
      },
      used: [],
      usedConfig: {
        selectMode: false,
        columns: [{name: "label", label: "资源名称", sortable: false, width: 200},
          {name: "metaClass", label: "资源类型", sortable: false, width: 100, type: "meta"},
          {name: "ip", label: "IP地址", width: 150, type:"IP", widthFixed: true},
          {name: "crdt", label: "访问凭据", sortable: false, type: "template", width: 280, widthFixed: false}],
        sort: {column: 'updatedTime', order: 'desc'},
        operation: {
          actions: [
            {
              name: "reconnect", label: "重连", icon: "el-icon-link", hide: true, validate: (row, index) => {
                let cre = this.map[row.id];
                if (cre == null) {
                  return false;
                } else if (cre.credentialId !== this.credential.id || cre.status == 1) {
                  return false;
                } else {
                  return true;
                }
              }, act: (row, index) => {
                this.openReconnect(row);
              }
            }]
        },
        maxHeight: 500,
        total: 0,
      },
      map: {},
      test: {
        visible: false,
        result: 0,
        resourceId: null,
        message: ""
      },
      loading:false,
      usedPager: new Pagination(),
    }
  },
  created() {
  },
  watch: {},
  mounted() {
    this.loadUsed();
  },
  methods: {
    loadPage(config) {
      let params = JSON.parse(JSON.stringify(config));
      params.metaClass = this.meta;
      let filters = [];
      if (this.conditions != null && this.conditions.length > 0) {
        this.conditions.forEach(con => {
          filters.push(this.__newFilter({
            column: "ip",
            type: "IP",
            comparison: "EQ",
            params: con,
            condition: "OR"
          }))
        })
      }
      params.filters = this.__andFilters(config.filters, filters);
      const newFilters = [this.__newFilter({column: "metaClass", comparison: "N_I", params: "Subnet,Link,Device,ipDevice,hubDevice,macDevice,unknownSwitch"})];
      params.filters = this.__andFilters(params.filters, newFilters);

      resourceService.page(params).then(res => {
        if (res.status == 200) {
          let ids = [];
          for (let row of res.data.rows) {
            ids.push(row.id);
          }
          this.refreshStatus(ids);
          this.page = res.data.rows;
          this.hitConfig.total = res.data.total
        } else {
          this.$errorTip("读取资源失败：" + res.message);
        }
      }).catch(err => {
        console.log(err);
      });
    },
    refreshStatus(ids) {
      credentialService.listResources(ids).then(res => {
        if (res.status == 200) {
          let key = this.credential.protocol;
          for (let one of res.data) {
            if (one != null) {
              let item = one[key];
              if (item != null) {
                this.$set(this.map, item.resourceId, item);
              }
            }
            // this.$set(this.map, item.resourceId, item);
          }
        } else {
          this.$errorTip("读取资源失败：" + res.message);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    async loadUsed() {
      await this.queryUsed();
      this.$refs.usedTable.reloadData();
    },
    queryUsed() {
      return credentialService.listResourcesById(this.credential.id).then(res => {
        if (res.status == 200) {
          if (res.data != null && res.data.length > 0) {
            let ids = [];
            for (let item of res.data) {
              ids.push(item.resourceId);
              this.$set(this.map, item.resourceId, item);
            }
            let model = {
              metaClass: "Resource",
              pageNum: 1,
              pageSize: ids.length,
              filters: [this.__newFilter({column: "id", comparison: "IN", params: ids})]
            };
            return resourceService.page(model).then(re => {
              if (re.status == 200) {
                this.usedPager.setList({ list: re.data.rows });
              } else {
                this.$errorTip("读取资源失败：" + res.message);
              }
            }).catch(err => {
              console.log(err);
            })
          }
        } else {
          this.$errorTip("读取资源失败：" + res.message);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    pagingUsed(config) {
      const { list, total } = this.usedPager.getPageList(config);

      this.used = list;
      this.usedConfig.total = total;
    },
    setCredential(resourceId) {
      const status = 0;
      return credentialService.setCredential(this.credential.id, this.credential.protocol, resourceId, status).then(res => {
        if (res.status === 200) {
          return res;
        } else {
          return Promise.reject(res.message)
        }
      })
    },

    openReconnect(row, resolve, reject) {
      this.test.result = 0;
      this.test.resourceId = row.id;
      this.test.visible = true;
      this.reconnect(row, resolve, reject)
    },

    reconnect(row, resolve, reject) {
      const {id} = row;
      toolService.testConnection(id, this.credential.id).then(res => {
        if (res.status == 200) {
          let data = getObject(res.data);
          const isSnmp = this.credential.protocol === "snmp";
          const isTelnet = this.credential.protocol === "telnet";

          if (isSnmp) {
            const resData = getObject(res.data);
            const { read, write } = resData;
            // 读、写都成功
            let result = -1

            // 都成功
            if (read && write) {
              result = 1;
            } else if (read || write) {
              // 只有一个
              result = 2
            }

            let message = "";

            if (read) {
              message = "SNMP读测试：成功";
            } else {
              message = "SNMP读测试：失败";
            }

            if (write) {
              message += "、SNMP写测试：成功";
            } else {
              message += "、SNMP写测试：失败";
            }

            this.test.result = result;
            this.test.message = message;
            this.refresh();
          } else if (isTelnet) {
            const resData = getObject(res.data);
            const { connect } = resData;

            if (connect) {
              this.test.result = 1;
              this.test.message = "";
              this.closeReconnect();
              this.refresh();
            } else {
              this.test.result = -1;
              this.test.message = res.message;
            }
          } else {
            if (data === true) {
              this.test.result = 1;
              this.test.message = "";
              this.closeReconnect();
              this.refresh();
            } else {
              this.test.result = -1;
              this.test.message = res.message;
            }
          }
        } else {
          this.test.message = res.message;
          this.test.result = -1;
        }
      }).catch(err => {
        // this.$errorTip("测试失败");
        this.test.result = -1;
        this.test.message = "测试失败";
      })
    },

    confirmReconnect(row, resolve, reject) {
      if (row) {
        this.test.resourceId = row.id;
      }
      const status = 0;
      credentialService.setCredential(this.credential.id, this.credential.protocol, this.test.resourceId, status).then(res => {
        if (res.status == 200) {
          this.closeReconnect();
          this.refresh();
          if (resolve) {
            resolve(res);
          }
        } else {
          this.$errorTip("设置失败:" + res.message);
        }
      }).catch(err => {
        console.error(err);
        if (reject) {
          reject();
        }
        this.$errorTip("设置失败");
      });
    },
    getTitle(row) {
      let item = this.map[row.id];
      if (item != null) {
        return item.credential;
      }
      return ""
    },
    getStatus(row) {
      let item = this.map[row.id];

      if (item != null) {
        if (item.status === 1) {
          return "success";
        } else if ([0, -1].includes(item.status)) {
          return "error";
        }
      }
      return "error"
    },
    closeReconnect() {
      this.test.visible = false;
      this.test.resourceId = null;
    },
    refresh() {
      this.$refs.table?.reloadData();
      this.loadUsed();
    },
    canSetCredential(row) {
      let cre = this.map[row.id];
      if (cre == null) {
        return true;
      } else if (cre.credentialId !== this.credential.id) {
        return true;
      } else {
        return false;
      }
    },
    async batchSet() {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: '请选择要替换访问凭据的资源',
          type: 'warning'
        });
        return;
      }
      this.loading = true;
      let pList = [];
      selection.forEach(r => {
        if (this.canSetCredential(r)) {
          pList.push(this.setCredential(r.id));
        }
      });
      Promise.all(pList).then(() => {
        this.$success("替换完成")
      }).catch(message => {
        this.$error("替换失败:" + message)
      }).finally(() => {
        this.refresh();
        this.loading = false
      })
    },
  },
  computed: {
    usedTitle() {
      return "绑定资源(" + this.usedConfig.total + ")";
    },
    failMessage() {
      const title = this.credential.protocol === "snmp" ? "" : "失败";
      const message = this.test.message || "";

      return [title, message].filter(Boolean).join("：");
    },
  }
};
