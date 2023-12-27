import metaOid from "./metaOid.vue"

export default {
  components: {
    metaOid
  },
  computed: {
  },
  data() {
    return {
      type: "meta_oid",
      list: [{
        type:"meta_oid",
        label: "sysoid解析"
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