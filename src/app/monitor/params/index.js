import metaOid from "./metaOid.vue"
import metaMac from "./metaMac.vue"
import metaModel from "./metaModel.vue"

export default {
  components: {
    metaOid,
    metaMac,
    metaModel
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
      }, {
        type:"productId",
        label: "型号OID"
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