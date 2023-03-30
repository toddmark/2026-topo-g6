import formDetail from "@/app/form/running/detail.vue";

export default {
  components: {
    formDetail
  },
  props: {
    form: {
      required: false,
    },
  },
  data() {
    return {
      mode: {type: "overview"},
      object: {}
    };
  },
  created() {
  },
  methods: {
  },
  watch: {},
  computed: {
  }
};
