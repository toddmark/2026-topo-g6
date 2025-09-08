import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";

export default {
  components: {
    formBody
  },
  props: {
    propMeta: {},
    propId: {},
  },
  data() {
    return {
      id: null,
      mode: { type: "edit" , id: this.propId || this.$route?.params?.id || this.$attrs.id},
      formName: "",
      meta: "",
      form: {},
      object: null,
      isShowFormBody: true,
      finishedInitData: false,
    };
  },
  watch: {
    unsaveObj: {
      handler(unsaveObj) {
        this.$emit("updateUnsave", { unsaveObj });
      },
      deep: true,
      immediate: true,
    },
  },
  created() {
    this.meta = this.propMeta || this.$route?.params?.meta || this.$attrs.meta;
    this.formName = this.__getMetaForm(this.meta, "RESOURCE", "config");
    this.id = this.propId || this.$route?.params?.id || this.$attrs.id
    this.getDetail().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['object'] )
        this.$addToWatchMap({ props: ["object"] });
      })
    })
  },
  beforeDestroy() {
    this.$clearUnwatchMap();
  },
  methods: {
    finishInitData() {
      this.finishedInitData = true;
      this.resetUnsaveValue();
    },
    resetUnsaveValue() {
      this.unsave = false;
      this.$set(this.unsaveObj, "object", false)
    },
    getDetail() {
      return new Promise((resolve, reject) => {
        formService.get(this.formName).then(res => {
          if (res.status == 200) {
            this.form = res.data;
            formDataService.get(this.formName, this.id).then(objectRes => {
              if (objectRes.status == 200) {
                this.object = objectRes.data;
                console.log("this.object", this.object);
                if(this.$attrs.id == null) {
                  const val = (this.object.ip != null && this.object.ip != '' && this.object.ip.trim()) || (this.object.label != null && this.object.label != '' && this.object.label.trim())
                  const { path } = this.$route;
                  this.$updateVisitedView({
                    path,
                    subTitle: val,
                  });
                }
                resolve()
              }else{
                reject()
                this.object = {};
                // this.$message.error("加载数据失败:" + objectRes.message);
                this.$errorTip("加载数据失败:" + objectRes.message);
              }
            });
          } else {
            reject()
            // this.$message.error("加载表单失败:" + res.message);
            this.$errorTip("加载表单失败:" + res.message);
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
    toAdd() {
      this.$toPage({ name: "resourceAdd", params: { meta: this.meta }, query: { form: this.formName } });
    },
    refreshFormBody() {
      this.isShowFormBody = false;
      this.$nextTick(() => {
        this.isShowFormBody = true;
      })
    },
    save() {
      return new Promise((resolve, reject) => {
        this.$refs.form.$validate().then(res => {
          this.$refs.form.$beforeSubmit();
          formDataService.save(this.formName, this.object).then(res => {
            if (res.status == 200) {
              this.$success("保存成功");
              this.$refs.form.$afterSave(this.id);
              this.getDetail().then(() => {
                this.refreshFormBody();
                setTimeout(() => {
                  this.unsave = false
                  this.resetUnsaveValue();
                }, 0)
              })
              resolve()
            } else {
              this.$errorTip("保存失败:" +res.message);
              reject("保存失败:" +res.message)
            }
          }).catch(err => {
            this.$errorTip("保存失败：" + err);
            console.log(err);
            reject("保存失败：" + err)
          })
        }).catch(err => {
          this.$message.error('有校验项不通过');
          if(typeof err === 'object' && err.noticeMode && err.noticeMode === 'form') {
            this.$errorTip("保存失败：" + err.message);
          }
          console.log(err);
          let errMsg = '保存失败'
          if(typeof err === 'object' && err.message != null && err.message !== '') {
            errMsg = "保存失败：" + err.message
          } else if(err != null && err !== '') {
            errMsg = "保存失败：" + err
          }
          reject(errMsg)
        })
      })
    },
    onDirty() {
      if (this.finishedInitData) {
        this.unsave = true;
        this.$set(this.unsaveObj, "object", true)
      }
    },
  },
};
