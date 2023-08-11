import formBody from "@/app/form/running/body.vue";

export default {
  components: {
    formBody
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
