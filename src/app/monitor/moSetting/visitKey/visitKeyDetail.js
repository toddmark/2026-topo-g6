import visitKeyService from '@/api/monitor/moSetting/visitKey/visitKeyService'
import CasCader from '@/app/components/cascader'
export default {
  name: 'visitKeyDetail',
  components: {
    CasCader
  },
  data() {
    return {
      root: "",
      properties: [],
      //temp: { filters: [{ column: "name", comparison: "NE", params: "1", condition: "and", filters: [{ column: "label", comparison: "LT", params: "2", condition: "or", filters: [] }] }, { column: "label", comparison: "LT", params: "2", condition: "or", filters: [] }, { column: "name", comparison: "NE", params: "1", condition: "and", filters: [] }] },
      //filter:{},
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
    //this.$store.getters.resourceInfo["Resource"]
    //this.$store.getters.dictionaryInfo["system_flag"]
    this.name = this.$route.params.name
    this.getData()
  },
  activated() {
    this.getData()
  },
  watch: {
    "form.resourceClass": {
      handler(val) {
        let res = this.$store.getters.resourceInfo[val];
        this.properties.splice(0, this.properties.length);
        if (JSON.stringify(res.properties) == "{}") {
          this.$message.error(val + "里没有field值")
        }
        else {
          for (var key in res.properties)
            this.properties.push({ label: res.properties[key].label, value: res.properties[key].name });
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
    // receive(val) {
    //   this.properties = []
    //   this.properties = val
    // },
    getData() {
      visitKeyService.getVisitKeyInfo(this.name).then(res => {
        if (res.status === 200) {
          this.form = res.data ? res.data : {}
          let sto = this.$store.getters.resourceInfo[this.form.resourceClass]
          this.properties.splice(0, this.properties.length)
          for (var key in sto.properties){
            this.properties.push({ label: sto.properties[key].label, value: sto.properties[key].name });
          }
        } else {
          this.$message.error(res.message);
        }
      })
    },
    goback() {
      this.$router.go(-1)
    },
    goEdit() {
      this.$toPage({
        name: 'visitKeyEdit',
        params: {
          name: this.name
        }
      })
    },
  },
};