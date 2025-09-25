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
        this.initObjectValue(this.object, this.form.elements)
        this.formName = name;
        setTimeout(() => {
          this.$watchPropsChange(['object'] )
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
        this.$refs.form.$beforeSubmit();
        formDataService.save(this.formName, this.object).then(res => {
          if (res.status == 200) {
            this.$success("保存成功");
            this.$refs.form.$afterSave(res.data.id);
            this.$nextTick(() => {
              this.$toPage({name: "resourceEdit", params: {id: res.data.id, meta: res.data.metaClass}}, true);
            })
          }else if(res.status === 2001){
          }else{
            this.$errorTip("保存失败:" +res.message);
          }
        }).catch(err => {
          this.$errorTip("保存失败：" + err);
          console.log(err);
        })
      }).catch(err => {
        this.$message.error('有校验项不通过');
        if(typeof err === 'object' && err.noticeMode && err.noticeMode === 'form') {
          this.$errorTip("保存失败：" + err.message);
        }
        console.log(err);
      })
    },
    initObjectValue(object, elements) {
      if(elements && elements.length > 0) {
        elements.forEach(ele => {
          if(ele.property != null && ele.property !== '' && ele.property != 'metaClass') {
            this.$set(object, ele.property, null)
          }
          if(ele.type === 'radio') {
            if(ele.parameters?.options?.length > 0) {
              ele.parameters.options.forEach(option => {
                this.$set(option, "disabled", !!option.disalbed)
              })
            }
          }
          this.initObjectValue(object, ele.children)
        })
      }
    }
  },
  watch: {},
  computed: {
  }
};
