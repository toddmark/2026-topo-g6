import resourceService from '@/api/cmdb/resourceService.js';
import credentialService from '@/api/monitor/credentialService.js';
import { protocol2Name } from './utils/config';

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
        columns: [{ name: "label", label: "资源名称", width: 200 },
        { name: "metaClass", label: "资源类型", width: 100, type: "meta" },
        { name: "ip", label: "IP地址", width: 100, type: "IP" },
        { name: "crdt", label: "访问凭据", type: "template", width: 280, widthFixed: false }],
        sort: { column: 'updatedTime', order: 'desc' },
        operation: {
          actions: [{
            name: "setThis", label: "设为当前", icon: "&#xe68c;", validate: (row, index) => {
              if (this.map[row.id] == null) {
                return true;
              } else {
                return false;
              }
            }, act: (row, index) => {
              this.setCredential(row.id);
            }
          }]
        }
      },
      used: [],
      usedConfig: {
        columns: [{ name: "label", label: "资源名称", width: 200 },
        { name: "metaClass", label: "资源类型", width: 100, type: "meta" },
        { name: "ip", label: "IP地址", width: 100, type: "IP" },
        { name: "crdt", label: "访问凭据", type: "template", width: 280, widthFixed: false }],
        sort: { column: 'updatedTime', order: 'desc' }
      },
      map: {}
    }
  },
  created() {
  },
  watch: {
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
          for (let one of res.data) {
            if (one != null) {
              let item = item[credential.protocol];
              if (item != null) {
                this.$set(this.map, item.resourceId, item);
              }
            }
            this.$set(this.map, item.resourceId, item);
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
            let model = { metaClass: this.meta, pageNum: 1, pageSize: ids.length, filters: [this.__newFilter("id", "IN", ids)] };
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
    test() {

    },
    refresh() {
      this.$refs.table.reloadData();
    },
  },
  computed: {
    usedTitle() {
      return "已关联 (" + this.used.length + ")";
    }
  }
};