import resourcePicker from "@/app/components/resource/picker/index.vue";
import healthDevSettingService from "@/api/operation/healthDevSettingService";
import {debounce} from "lodash";

export default {
  name: 'healthRuleBase',
  components: {resourcePicker},
  props: ["form", "readonlyList"],
  data() {
    return {
      rules: {
        label: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
        title: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ]
      },
      categoryList: []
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
    this.initCategory();
  },
  methods: {
    initCategory() {
      healthDevSettingService.getSettings().then(res => {
        res.data.forEach((category) => {
          if (category.itemList.some(item => item.enable)) {
            this.categoryList.push(category.name);
          }
        })
      });
    },
    validate(callback) {
      this.$refs.form.validate((valid, unPassFields) => {
        if (valid && !this.hasResource()) {
          callback(false, 'resource')
        } else {
          callback(valid, unPassFields)
        }
      })
    },
    isReadonly(name) {
      return this.readonlyList && this.readonlyList.includes(name);
    },
    checkChangedAndGo(callback) {
      if (!callback) {
        callback = () => {
          this.$toPage({
            name: 'healthRules'
          }, true)
        };
      }
      callback();
    },
    hasResource() {
      return this.form.resourceType !== 'custom' || (this.form.resourceIdList && this.form.resourceIdList.length) || (this.form.ipList && this.form.ipList.length)
    }
  }
};
