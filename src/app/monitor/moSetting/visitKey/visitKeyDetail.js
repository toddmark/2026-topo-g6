import visitKeyService from '@/api/monitor/visitKeyService'
import ResourceMeta from '@/app/components/resourceMeta/index.vue'
import resourceList from './resourceList.vue';

export default {
  name: 'visitKeyDetail',
  components: {
    ResourceMeta,
    resourceList
  },
  data() {
    return {
      root: "",
      properties: [],
      name: "",
      form: {
        conditions: {},
        description: "",
        flag: "",
        id: null,
        name: "",
        parameters: {},
        protocol: "",
        resourceClass: ""
      },
      activeNames: ['1', '2', '3'],
    }
  },
  created() {
    this.name = this.$route.params.name
    this.getData()
  },
  watch: {
    "form.resourceClass": {
      handler(val) {
        let res = this.$store.getters.resourceMeta[val];
        this.properties.splice(0, this.properties.length);
        if (JSON.stringify(res.properties) == "{}") {
          this.$message.error(val + "里没有field值")
        }
        else {
          for (var key in res.properties) {
            this.properties.push({ label: res.properties[key].label, value: res.properties[key].name });
          }
        }
      }
    }
  },
  methods: {
    isFilterPanel(data) {
      if (data == null || data.filters == null)
        return false
      else
        return true
    },
    getData() {
      visitKeyService.getVisitKeyInfo(this.name).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          let sto = this.$store.getters.resourceMeta[this.form.resourceClass]
          this.properties.splice(0, this.properties.length)
          for (var key in sto.properties) {
            this.properties.push({ label: sto.properties[key].label, value: sto.properties[key].name });
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$toPage({
        name: 'visitKey'
      }, true)
    },
    goEdit() {
      this.$toPage({
        name: 'visitKeyEdit',
        params: {
          name: this.name
        }
      }, true)
    },
  },
};