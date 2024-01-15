import resourcePicker from "@/app/components/resource/picker/index.vue";
import { debounce } from "lodash";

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
      }
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        if(!this.form.id) {
          return
        }
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  computed: {},
  methods: {
    validate(callback) {
      this.$refs.form.validate((valid, unPassFields) => {
        if(valid && !this.hasResource()){
          callback(false, 'resource')
        }else{
          callback(valid, unPassFields)
        }
      })
    },
    isReadonly(name) {
      return this.readonlyList && this.readonlyList.includes(name);
    },
    checkChangedAndGo(callback) {
      if(!callback){
        callback = () => {
          this.$toPage({
            name: 'healthRules'
          }, true)
        };
      }
      callback();
      if (JSON.stringify(this.form) !== this.initialData) {
        this.$confirm('有数据未保存，要放弃吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          callback();
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        callback();
      }
    },
    hasResource(){
      return this.form.resourceType!=='custom' || (this.form.resourceIdList && this.form.resourceIdList.length) || (this.form.ipList && this.form.ipList.length)
    }
  }
};
