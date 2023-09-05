import ipManagementService from '@/api/ip/ipManagementService.js';
import iconService from "@/api/icon/iconService.js";
import imgSeleUpload from '@/app/components/imgSeleUpload'
import ResourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: 'ipManagementDetail',
  components: {
    imgSeleUpload,
    ResourceMeta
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
      activeNames: ['1', '2'],
    }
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
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$toPage({
        name: 'ipManagement'
      }, true)
    },
  },
};