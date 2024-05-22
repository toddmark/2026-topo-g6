import ipManagementService from '@/api/ip/ipManagementService.js';
import imgSetting from '@/app/components/imgSetting';
import resourceMeta from '@/app/components/meta/resource/index.vue';
import { debounce } from "lodash";

export default {
  name: 'ipManagementDetail',
  components: {
    imgSetting,
    resourceMeta
  },
  data() {
    return {
      root: "",
      form: {
        id: null,
        ip: "",
        linkId: null,
        mac: "",
        resourceId: null,
        resourceClass: "",
        resourceName: "",
        portName: "",
        portStatus: "",
        connectedTo: {
          ip: "",
          resourceId: null,
          resourceClass: "",
          resourceName: "",
          portName: "",
          portStatus: ""
        },
        updatedTime: null
      },
    }
  },
  watch: {
    "form.ip": {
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
    this.form.ip = this.$route.params.ip
    this.form.linkId = this.$route.query.linkId
    this.getIp()
  },
  methods: {
    getIp() {
      ipManagementService.getIp({
        ip: this.form.ip,
        linkId: this.form.linkId
      }).then(res => {
        if(res.status == 200) {
          this.form = res.data
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "ipManagement",
        },
        close: true,
      });
    },
  },
};
