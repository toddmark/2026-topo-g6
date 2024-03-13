import {debounce} from "lodash";

export default {
  name: 'trapTranslateBase',
  components: {},
  props: ["form", "readonlyList"],
  data() {
    return {
      rules: {
        label: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        oid: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        value: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      }
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        if (!this.form.id) {
          return
        }
        const {path} = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  computed: {},
  mounted() {

  },
  methods: {
    isReadonly(name) {
      return this.readonlyList && this.readonlyList.includes(name);
    },
    checkChangedAndGo(callback) {
      if (!callback) {
        callback = () => {
          this.$toPage({
            name: 'trapTranslate'
          }, true)
        };
      }
      callback();
    },
    validate() {
      return this.$refs.form.validate();
    },
  }
};
