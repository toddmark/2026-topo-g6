import ipManagementService from '@/api/ip/ipManagementService.js';
import iconService from "@/api/icon/iconService.js";
import imgSeleUpload from '@/app/components/imgSeleUpload'
import ResourceMeta from '@/app/components/resourceMeta/index.vue'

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
    this.form.id = this.$route.params.id
    this.getIp()
  },
  methods: {
    getIp() {
      ipManagementService.getIp(this.form.id).then(res => {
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