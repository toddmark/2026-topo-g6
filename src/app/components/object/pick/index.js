
export default {
  components: {  },
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {},
    meta: {
      type: String,
    },
    template: {
      type: String,
      default: "resource"
    },
    formName: {
    },
    title: {
      type: String,
    },
    limit: {
      required: false,
      default: -1,
    },
    used: {
      type: Array,
      required: false,
      default() {
        return [];
      },
    },
  },
  data() {
    return {
    };
  },
  created() {
    let metaClass = this._getMetaClass(this.meta, this.template);
    let form = metaClass.form
  },
  mounted() { },
  methods: {
    loadPage(config){

    }
  },
  watch: {
  },
  computed: {

  }
};