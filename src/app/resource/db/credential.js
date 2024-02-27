import credentialService from '@/api/monitor/credentialService.js';
import credentialSelect from '@/app/components/credential/select/index.vue';
import toolService from '@/api/operation/toolService.js';

export default {
  components: {
    credentialSelect
  },
  props: {
    id: {
      require: true
    }
  },
  data() {
    const dictionaryCache = this.$store.getters.dictionaryInfo;
    let options = dictionaryCache.monitor_credential_protocol.options;
    let set = {};
    let data = {};
    for (let option of options) {
      set[option.value] = true;
      data[option.value] = {};
    }
    return {
      options: options,
      set: set,
      data: data,
      test: {
        visible: false,
        result: 0,
        credential: null,
        message: ""
      }
    };
  },
  computed: {
  },
  created() {
    this.refresh()
  },
  mounted() {
  },
  methods: {
    refresh() {
      credentialService.getResourceCredential(this.id).then(res => {
        if (res.status == 200) {
          if (res.data != null) {
            for (let key in res.data) {
              this.$set(this.set, key, true);
              this.$set(this.data, key, res.data[key]);
            }
          }
        } else {
        }
      }).catch(err => {
      })
    },
    getStatus(row) {
      let item = this.data[row.value];
      if (item != null) {
        if (item.status === 1) {
          return "success";
        } else if (item.status === -1) {
          return "error";
        } else if (item.status === 0) {
          return "info";
        }
      }
      return "info";
    },
    onChange(key, val) {
      if (val == false) {
        this.$set(this.data, key, {})
      }
    },
    onSelect(item) {
      this.$set(this.data, item.protocol, { credential: item.name, protocol: item.protocol, credentialId: item.id, status: 0, resourceId: this.id });
    },
    openTest(item) {
      console.log(item);
      this.test.item = item;
      this.test.result = 0;
      this.test.message = "";
      this.test.visible = true;
      this.reconnect();
    },
    reconnect() {
      toolService.testConnection(this.id, this.test.item.credentialId).then(res => {
        if (res.status == 200) {
          if (res.data === true) {
            this.test.result = 1;
            this.test.message = "";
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
    confirmReconnect() {
      credentialService.setCredential(this.test.item.credentialId, this.test.item.protocol, this.id).then(res => {
        if (res.status == 200) {
          this.closeReconnect();
          this.refresh();
        } else {
          this.$errorTip("设置失败:" + res.message);
        }
      }).catch(err => {
        this.$errorTip("设置失败");
      });
    },
    closeReconnect() {
      this.test.visible = false;
      this.test.item = null;
    },
  },
  watch: {
  }
};