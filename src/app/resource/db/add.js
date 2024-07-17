import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";

export default {
  components: {
    formBody
  },
  props: {
  },
  data() {
    return {
      mode: { type: "add" },
      formName: "",
      meta: "",
      form: {},
      object: { metaClass : ""}
    };
  },
  created() {
    let name = this.$route.query.form;
    this.object.metaClass = this.$route.params.meta;
    formService.get(name).then(res => {
      if (res.status == 200) {
        this.form = res.data;
        this.formName = name;
        setTimeout(() => {
          this.$watchPropsChange(['form', 'object'] )
        }, 0)
      } else {
        // this.$message.error("加载表单失败:" + res.message);
        this.$errorTip("加载表单失败:" + res.message);
      }
    }).catch(err => {
      // this.$message.error(err);
      this.$errorTip(err)
    })
  },
  methods: {
    goback() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({ to: { name: "resourceDB" }, close: true });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({ to: { name: "resourceDB" }, close: true });
      }
    },
    save() {
      this.$refs.form.$validate().then(re => {
        formDataService.save(this.formName, this.object).then(res => {
          if (res.status == 200) {
            this.$success("保存成功");
            this.$toPage({name: "resourceEdit", params: {id: res.data.id, meta: res.data.metaClass}}, true);
          }else{
            this.$errorTip("保存失败:" +res.message);
          }
          debugger;
        }).catch(err => {
          this.$errorTip("保存失败");
          console.log(err);
        })
      }).catch(err => {
        console.log(err);
      })
    }
  },
  watch: {},
  computed: {
  }
};
