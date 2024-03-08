import resourceService from '@/api/cmdb/resourceService.js';
import credentialService from '@/api/monitor/credentialService.js';
import toolService from '@/api/operation/toolService.js';

export default {
  components: {
  },
  props: {
    credential: {
      require: true
    },
    meta: {
      type: String,
      require: true
    },
    conditions: {
    }
  },
  data() {
    return {
      current: "hit",
      page: [],
      hitConfig: {
        selectMode: "multi",
        columns: [{ name: "label", label: "资源名称", width: 200 },
        { name: "metaClass", label: "资源类型", width: 100, type: "meta" },
        { name: "ip", label: "IP地址", width: 100, type: "IP" },
        { name: "crdt", label: "访问凭据", type: "template", width: 280, widthFixed: false }],
        sort: { column: 'updatedTime', order: 'desc' },
        operation: {
          actions: [
            {
              name: "setThis", label: "使用本凭据替换当前使用凭据", icon: "&#xe67a;", hide: true, validate: (row, index) => {
                let cre = this.map[row.id];
                if (cre == null) {
                  return true;
                } else if (cre.credentialId !== this.credential.id) {
                  return true;
                } else {
                  return false;
                }
              }, act: (row, index) => {
                this.confirmReconnect(row);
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
        columns: [{ name: "label", label: "资源名称", width: 200 },
        { name: "metaClass", label: "资源类型", width: 100, type: "meta" },
        { name: "ip", label: "IP地址", width: 100, type: "IP" },
        { name: "crdt", label: "访问凭据", type: "template", width: 280, widthFixed: false }],
        sort: { column: 'updatedTime', order: 'desc' },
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
      }
    }
  },
  created() {
  },
  watch: {
  },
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
            let model = { metaClass: "Resource", pageNum: 1, pageSize: ids.length, filters: [this.__newFilter("id", "IN", ids)] };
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
    setCredential(id) {
      credentialService.setCredential(this.credential.id, this.credential.protocol, id).then(res => {
        if (res.status == 200) {
          this.$refs.table.reloadData();
        }
      }).catch(err => {
      })
    },

    openReconnect(row, resolve, reject) {
      this.test.result = 0;
      this.test.resourceId = row.id;
      // this.test.visible = true;
      this.reconnect(row, resolve, reject)
    },

    reconnect(row, resolve, reject) {
      const { id } = row;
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

    batchSet() {

      (async () => {
        const selection = this.$refs.table.getSelection();
        let multi = item => {
          return new Promise((resolve, reject) => {
            //定时器模拟请求

            this.openReconnect(item, resolve, reject);
            // resolve("第" + item.id + "个请求成功")
            // setTimeout(() => {
            //   //处理逻辑
            //   arr[i] += 10;
            // }, 1000);
          });
        };
        //for循环调接口
        for (let i = 0; i < selection.length; i++) {
          const result = await multi(selection[i]);
          //1秒打印一次 实现同步
          console.log(result);
          console.log(selection);
        }
        //最终结果
        console.log(selection, "最终结果");
      })();



      // let arr = [1,2,3,4,5]
      // let multi = (i) => {
      //   return new Promise((resolve, reject) => {
      //     setTimeout(() => {
      //       arr[i] += 10;
      //       resolve('adf')
      //     }, 1000)
      //   })
      // };

      // selection.forEach(async (item) => {
      //   const res = await multi(item);
      //   console.log("🚀 ~ selection.forEach ~ res:", res)
      // })
      // this.openReconnect(item);
    },
  },
  computed: {
    usedTitle() {
      return "绑定资源(" + this.used.length + ")";
    }
  }
};
