import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";
import { debounce } from "lodash";

export default {
  components: {
    formBody
  },
  props: {
  },
  data() {
    return {
      id: null,
      mode: { type: "edit" },
      formName: "",
      meta: "",
      form: {},
      object: null
    };
  },
  watch: {
    "object.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.id = this.$route.params.id;
    let name = this.$route.query.form;
    this.getDetail(name).then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['form', 'object'] )
      })
    })
  },
  methods: {
    getDetail(name) {
      return new Promise((resolve, reject) => {
        formService.get(name).then(res => {
          if (res.status == 200) {
            this.form = res.data;
            this.formName = name;
            formDataService.get(this.formName, this.id).then(objectRes => {
              if (objectRes.status == 200) {
                this.object = objectRes.data;
                resolve()
              } else {
                reject()
                this.object = {};
                this.$error("加载数据失败", objectRes);
              }
            });
          } else {
            reject()
            this.$error("加载表单失败", res);
          }
        });
      })
    },
    goback() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({ to: { name: "assetDB" }, close: true });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({ to: { name: "assetDB" }, close: true });
      }
    },
    toAdd() {
      this.$toPage({ name: "assetAdd", params: { meta: this.meta }, query: { form: this.formName } });
    },
    save() {
      this.$refs.form.$validate().then(valid => {
        if (valid) {
          this.$refs.form.$beforeSubmit();
          formDataService.save(this.formName, this.object).then(res => {
            if (res.status == 200) {
              this.$success("保存成功");
              let name = this.$route.query.form;
              this.getDetail(name).then(() => {
                this.$nextTick(() => {
                  this.unsave = false
                })
              })
            } else {
              this.$error("保存失败", res);
            }
          }).catch(err => {
            this.$error("保存失败", err);
            console.log(err);
          })
        }
      }).catch(ex => {
        this.$error("保存失败", ex);
        console.log(ex);
      })
    }
  },
  computed: {
  }
};
