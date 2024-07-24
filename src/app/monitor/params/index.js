import metaOid from "./metaOid.vue"
import metaMac from "./metaMac.vue"

export default {
  components: {
    metaOid,
    metaMac
  },
  computed: {
  },
  data() {
    return {
      type: "meta_oid",
      list: [{
        type:"meta_oid",
        label: "sysoid解析"
      }, {
        type:"mac",
        label: "mac识别库"
      }],
    };
  },
  created() {
  },
  methods: {
    typeClick(val){
      this.type = val;
    },
  },
  watch: {
    type(val){
    }
  }
};