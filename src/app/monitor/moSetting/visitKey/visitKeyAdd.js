import visitKeyService from '@/api/monitor/moSetting/visitKey/visitKeyService'
import CasCader from '@/app/components/cascader'
export default {
  name: 'visitKeyAdd',
  components: {
    CasCader
  },
  data() {
    return {
      root: "",
      fields: [],
      //temp: { filters: [{ column: "name", comparison: "NE", params: "1", condition: "and", filters: [{ column: "label", comparison: "LT", params: "2", condition: "or", filters: [] }] }, { column: "label", comparison: "LT", params: "2", condition: "or", filters: [] }, { column: "name", comparison: "NE", params: "1", condition: "and", filters: [] }] },
      //filter:{},
      form: {
        conditions: {},
        description: "",
        flag: "1",
        name: "",
        parameters: {},
        protocol: "",
        resourceClass: ""
      },
      back: {},
      rules: {
        name: [
          { required: true, message: '请输入访问凭据标识', trigger: 'blur' }
        ],
        protocol: [
          { required: true, message: '请输入协议类型', trigger: 'blur' }
        ],
        resourceClass: [
          { required: true, message: '请选择资源类型', trigger: 'blur' }
        ]
      },
      activeNames: ['1', '2', '3'],
    }
  },
  created() {
  },
  activated() {
  },
  watch: {
    "form.resourceClass": {
      handler(val) {
        let res = this.$store.getters.resourceInfo[val];
        this.fields.splice(0, this.fields.length);
        if (res.fields.length < 1) {
          this.$message.error(val + "里没有field值")
        }
        else {
          for (let val of res.fields)
            this.fields.push({ label: val.label, value: val.name });
        }
      }
    }
  },
  methods: {
    // receive(val) {
    //   this.fields = []
    //   this.fields = val
    //   debugger
    // },
    goback() {
      this.$router.go(-1)
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.back = this.form
          visitKeyService.addVisitKey(this.back).then(res => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: 'success',
                onClose: () => {
                  this.$toPage({ name: 'visitKey' }, true)
                }
              });
            } else
              this.$message.error(res.message)
          })
        } else {
          return false;
        }
      });

    }
  },
};