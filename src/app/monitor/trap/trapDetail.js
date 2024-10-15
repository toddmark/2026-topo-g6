import trapSettingService from '@/api/monitor/trapSettingService.js';
import resourceService from "@/api/cmdb/resourceService.js";
import utils from '@/utils/utils.js'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import { debounce } from "lodash";

export default {
  name: 'trapDetail',
  components: {
    resourceMeta,
    resourcePicker
  },
  data() {
    return {
      root: "",
      form: {
        label: '',
        community: "",
        flag: 1,
        id: null,
        ip: "",
        resourceClass: '',
        resourceId: null,
        oid: "",
        time: null,
        type: "",
        variable: {},
        version: ""
      },
      variableList: [],
      tableConfig: {
        selectMode: false,
        columns: [
          { name: "key", label: "OID", width: 120, sortable: false },
          { name: "label", label: "释义", width: 120, sortable: false},
          { name: "value", label: "值", width: 120, sortable: false },
        ],
        operation: {
          width: 100,
          actions: [
            {name: "add", label: "新增告警规则", icon: "&#xe623;", permission: "monitor:logRule:add", act: this.addTrapSetting},
          ]
        },
        sort: {},
      },
      snmpOptions: [{
        label: 'V1',
        value: 'V1'
      }, {
        label: 'V2C',
        value: 'V2C'
      }],
      oids: [],
      oidOptions: [],
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.form.id = this.$route.params.id
    this.getTrapDetail()
  },
  methods: {
    getTrapDetail() {
      trapSettingService.getTrap(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          this.oids = this.form.oid != null && this.form.oid != ''? this.form.oid.split(','): []
          this.variableList = []
          if(this.form.variable != null && this.form.variable != '') {
            const dictionaryCache = this.$store.getters.dictionaryInfo
            const portStatusOptions = dictionaryCache["port_status"].options
            const adminStatusOptions = dictionaryCache["port_admin_status"].options
            this.getTrapRecognize().then(recogs => {
              this.form.variable = JSON.parse(this.form.variable)
              for (let [k, v] of Object.entries(this.form.variable)) {
                const findOid = recogs.find(reco => k.startsWith(reco.oid + ".") || k === reco.oid)
                if(findOid && findOid.eventProperty === "ifOperStatus") { // 运行状态需要翻译
                  const dictInfo = portStatusOptions.find(option => option.value === v)
                  if(dictInfo) {
                    v += "(" +dictInfo.label + ")"
                  }
                } else if(findOid && findOid.eventProperty === "ifAdminStatus") { // 管理状态需要翻译
                  const dictInfo = adminStatusOptions.find(option => option.value === v)
                  if(dictInfo) {
                    v += "(" +dictInfo.label + ")"
                  }
                }
                if(findOid && findOid.eventProperty === "ifIndex") { // 端口索引需要显示描述
                  resourceService.getResourceById(this.form.resourceId, "ports").then(res => {
                    if (res.status == 200) {
                      if(res.data.ports && res.data.ports.length > 0) {
                        const portInfo = res.data.ports.find(port => port.index == v)
                        if(portInfo && portInfo.name != null && portInfo.name !== '') {
                          v += "(" + portInfo.name + ")"
                        }
                      }
                    }
                    this.variableList.push({
                      key: k,
                      value: v,
                      label: findOid? findOid.label: ''
                    })
                  })
                } else {
                  this.variableList.push({
                    key: k,
                    value: v,
                    label: findOid? findOid.label: ''
                  })
                }
              }
            })
            // trapSettingService.getTrapSetting().then(res => {
            //   if(res.status == 200) {
            //     if(res.data.config != null) {
            //       this.variableList.forEach(v => {
            //         if(Object.hasOwn(res.data.config, v.key)) {
            //           v.description = res.data.config[v.key]
            //         }
            //       })
            //     }
            //   } else {
            //     // this.$message.error(res.message);
            //     this.$errorTip(res.message)
            //   }
            // })
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "trap",
        },
        close: true,
      });
    },
    formatterTime(time) {
      if(!time) {
        return ''
      }
      return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
    },
    getDefaultResource() {
      return this.__getDefaultResourceLabel(this.form);
    },
    addTrapSetting(row) {
      this.$toPage({
        name: 'trapSettingAdd',
        query: {
          oid: this.form.oid,
          version: this.form.version,
          manageIp: this.form.manageIp,
          params: JSON.stringify({
            oid: row.key,
            value: row.value
          })
        },
      });
    }
  },
};
