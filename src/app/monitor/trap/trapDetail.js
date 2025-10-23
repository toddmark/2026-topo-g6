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
        version: "",
        agentIp: "",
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
  computed: {
    isV1() {
      return this.form.version == "V1";
    },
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
            this.form.variable = JSON.parse(this.form.variable)
            const oids = Object.keys(this.form.variable)
            this.$getTrapRecognize(oids).then(recogs => {
              for (let [k, v] of Object.entries(this.form.variable)) {
                let showValue = v
                const findOid = recogs[k]
                if(findOid && findOid.enumType === 5) { // 值类型是端口，需要显示描述
                  if(this.form.resourceId != null) {
                    resourceService.getResourceById(this.form.resourceId, "ports").then(res => {
                      if (res.status == 200) {
                        if(res.data.ports && res.data.ports.length > 0) {
                          const portInfo = res.data.ports.find(port => port.index == v)
                          if(portInfo && portInfo.name != null && portInfo.name !== '') {
                            showValue += "(" + portInfo.name + ")"
                          }
                        }
                      }
                      this.variableList.push({
                        key: k,
                        value: showValue,
                        label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                        originValue: v
                      })
                    })
                  } else {
                    this.variableList.push({
                      key: k,
                      value: showValue,
                      label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                      originValue: v
                    })
                  }
                } else if(findOid && findOid.enumType === 4) { // 值类型是OID，则根据值还需要在查询一边oid详情
                  this.$getTrapRecognize([v]).then(recog => {
                    const oidDetail = recog[v]
                    if(oidDetail) {
                      showValue += "(" + (oidDetail.mibNodeLabel != null && oidDetail.mibNodeLabel !== ''? oidDetail.mibNodeLabel: oidDetail.mibNodeName) + ")"
                    }
                    this.variableList.push({
                      key: k,
                      value: showValue,
                      label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                      originValue: v
                    })
                  })
                } else if(findOid && findOid.enumType === 2) { // 值类型是自定义字典，需要用翻译库oid的字典项翻译值
                  if(findOid && findOid.enumList) {
                    const enumInfo = JSON.parse(findOid.enumList).find(option => option.value == v)
                    if(enumInfo) {
                      showValue += "(" +enumInfo.name + ")"
                    }
                  }
                  this.variableList.push({
                    key: k,
                    value: showValue,
                    label: findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName,
                    originValue: v
                  })
                } else if(findOid && findOid.enumType === 1) { // 值类型是系统字典，需要用系统字典项翻译值
                  if(findOid && findOid.sysEnum) {
                    const dictInfo = this.$store.getters.dictionaryInfo[findOid.sysEnum].find(option => option.value == v)
                    if(dictInfo) {
                      showValue += "(" +dictInfo.label + ")"
                    }
                  }
                  this.variableList.push({
                    key: k,
                    value: showValue,
                    label: findOid? findOid.label: '',
                    originValue: v
                  })
                } else { // 其它类型不翻译
                  let label = ''
                  if(findOid) {
                    label = findOid.mibNodeLabel != null && findOid.mibNodeLabel !== ''? findOid.mibNodeLabel: findOid.mibNodeName
                  }
                  this.variableList.push({
                    key: k,
                    value: showValue,
                    label: label,
                    originValue: v
                  })
                }
              }
            })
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
          specificTrap: this.form.specificTrap,
          params: JSON.stringify({
            oid: row.key,
            value: row.originValue
          })
        },
      });
    }
  },
};
