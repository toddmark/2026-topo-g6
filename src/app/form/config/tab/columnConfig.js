import draggable from "vuedraggable";

export default {
  components: {
    draggable,
  },
  props: {
    columns: {
      required: false,
    },
  },
  data() {
    return {
      activeNames: ["overview", "setting"],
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
