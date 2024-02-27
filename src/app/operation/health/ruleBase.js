import resourcePicker from "@/app/components/resource/picker/index.vue";
import imgSetting from '@/app/components/imgSetting'
import healthDevSettingService from "@/api/operation/healthDevSettingService";
import {debounce} from "lodash";

export default {
  name: 'healthRuleBase',
  components: {resourcePicker,imgSetting},
  props: ["form", "readonlyList"],
  reportStyles: [
    {
      label: "健康标题",
      value: "海得工业智能网管软件网络健康检测报告",
      enable: true,
      sort: 0
    },
    {
      label: "单位",
      value: "",
      enable: false,
      sort: 1
    },
    {
      label: "水印",
      value: "上海海得控制系统股份有限公司",
      enable: true,
      sort: 2
    },
    {
      label: "技术支持",
      value: "400-996-7557转4",
      enable: true,
      sort: 3
    },
    {
      label: "报告出品",
      value: "上海海得控制系统股份有限公司",
      enable: true,
      sort: 4
    },
    {
      label: "二维码",
      value: "health_hite_qrcode",
      enable: true,
      sort: 5
    }
  ],
  data() {
    return {
      rules: {
        label: [
          {required: true, message: '不能为空', trigger: 'blur'},
          {maxlength: true, message: '名称过长', trigger: 'blur'}
        ],
        resourceIdList:[
          { required: true, validator: this.checkResource, trigger: 'blur' }
        ],
        ipList:[
          { required: true, validator: this.checkResource, trigger: 'blur' }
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
    checkResource(rule, value, callback){
      if (!this.hasResource()) {
        callback(new Error('资源名称与管理IP不能同时为空'));
      } else {
        callback();
      }
    },
    hasResource() {
      return this.form.resourceType !== 'custom' || (this.form.resourceIdList && this.form.resourceIdList.length) || (this.form.ipList && this.form.ipList.length)
    }
  }
};
