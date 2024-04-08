import resourceService from '@/api/cmdb/resourceService.js';
import credentialService from '@/api/monitor/credentialService.js';
import toolService from '@/api/operation/toolService.js';
import { getObject } from "@/utils/index";
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import { getDefaultConfig, name2Config } from "@/app/components/protocols/utils/config";
import { fetchCredential } from "@/app/components/protocols/utils/requestWrapper";

const protocol2Name = {
  onvif: "onvif",
};

export default {
  components: {
    toolsDialog,
  },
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
        columns: [{name: "label", label: "资源名称", width: 200},
          {name: "metaClass", label: "资源类型", width: 100, type: "meta"},
          {name: "ip", label: "IP地址", width: 100, type: "IP"},
          {name: "crdt", label: "访问凭据", type: "template", width: 280, widthFixed: false, search: false}],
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
        columns: [{name: "label", label: "资源名称", width: 200},
          {name: "metaClass", label: "资源类型", width: 100, type: "meta"},
          {name: "ip", label: "IP地址", width: 100, type: "IP"},
          {name: "crdt", label: "访问凭据", type: "template", width: 280, widthFixed: false}],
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
        maxHeight: 500
      },
      map: {},
      test: {
        visible: false,
        result: 0,
        resourceId: null,
        message: ""
      },
      loading:false,
      act: getDefaultConfig(),
    }
  },
  created() {
  },
  watch: {},
  mounted() {
  },
  methods: {
    loadPage(config) {
      let params = JSON.parse(JSON.stringify(config));
      params.metaClass = this.meta;
      let filters = [];
      if (this.conditions != null) {
        filters = this.conditions.filters;
      }
      params.filters = this.__andFilters(config.filters, filters);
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
      this.loadUsed();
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
    loadUsed() {
      credentialService.listResourcesById(this.credential.id).then(res => {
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
              filters: [this.__newFilter("id", "IN", ids)]
            };
            resourceService.page(model).then(re => {
              if (re.status == 200) {
                this.used = re.data.rows;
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
    setCredential(resourceId) {
      return credentialService.setCredential(this.credential.id, this.credential.protocol, resourceId).then(res => {
        if (res.status === 200) {
          return res;
        } else {
          return Promise.reject(res.message)
        }
      })
    },

    openReconnect(row, resolve, reject) {
      const { protocol } = this.credential;
      const name = protocol2Name[protocol];
      const config = name2Config(name);

      if (config) {
        this.openToolsDialog(row);
      } else {
        this.test.result = 0;
        this.test.resourceId = row.id;
        // this.test.visible = true;
        this.reconnect(row, resolve, reject)
      }
    },

    async openToolsDialog(row) {
      if (this.fetchingCredential) return;
      
      const { protocol } = this.credential;

      this.fetchingCredential = true;
      const res = await fetchCredential({ resourceId: row.id, type: protocol });
      this.fetchingCredential = false;
      
      if (!res) return;
      
      const name = protocol2Name[protocol];
      const config = name2Config(name);

      if (protocol === "onvif") {
        const onvifData = res.data;
        const parameters = getObject(onvifData.parameters);
        const { username, password } = parameters;

        if (row.ip) {
          config.params.ipAddress = row.ip;
        }

        config.params.username = username;
        config.params.password = password;

        config.props.showVideo = false;
        config.props.showExcuteResult = true;

        config.visible = true;
        this.act = config;
      }
    },

    reconnect(row, resolve, reject) {
      const {id} = row;
      toolService.testConnection(id, this.credential.id).then(res => {
        if (res.status == 200) {
          if (res.data === true) {
            this.test.result = 1;
            this.test.message = "";
            this.confirmReconnect(row, resolve, reject);
          } else {
            this.test.result = -1;
            this.test.message = "测试失败";
          }
        } else {
          this.test.message = "测试失败:" + res.message;
          this.test.result = -1;
        }
      }).catch(err => {
        // this.$errorTip("测试失败");
        this.test.result = -1;
        this.test.message = "测试失败";
      })
    },

    confirmReconnect(row, resolve, reject) {
      this.test.resourceId = row.id;
      credentialService.setCredential(this.credential.id, this.credential.protocol, this.test.resourceId).then(res => {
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
        } else if (item.status === -1) {
          return "error";
        } else if (item.status === 0) {
          return "info";
        }
      }
      return "info"
    },
    closeReconnect() {
      this.test.visible = false;
      this.test.resourceId = null;
    },
    refresh() {
      this.$refs.table.reloadData();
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
      return "绑定资源(" + this.used.length + ")";
    }
  }
};
