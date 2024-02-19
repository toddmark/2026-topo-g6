import trapSettingService from '@/api/monitor/trapSettingService.js';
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
          { name: "value", label: "当前值", width: 120, sortable: false },
          { name: "description", label: "描述", width: 180, sortable: false }
        ],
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
            this.form.variable = JSON.parse(this.form.variable)
            for (let [k, v] of Object.entries(this.form.variable)) {
              this.variableList.push({
                key: k,
                value: v,
                description: ''
              })
            }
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
      this.$toPage({
        name: 'trap'
      }, true)
    },
    formatterTime(time) {
      if(!time) {
        return ''
      }
      return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
    },
    getDefaultResource() {
      const { resourceClass, ip } = this.form;
      const resourceClassCN = this.__getMetaLabel(resourceClass);
      const resource = { label: "" };

      if (resourceClassCN) {
        resource.label += resourceClassCN;
      }

      if (ip) {
        if (resource.label) {
          resource.label += `[${ip}]`;
        } else {
          resource.label += `${ip}`;
        }
      }

      return resource;
    },
  },
};
