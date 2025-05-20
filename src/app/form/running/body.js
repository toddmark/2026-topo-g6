import viewPad from "@/app/form/pad/view.vue";
import scriptUtils from "../service/scriptUtils";

export default {
  name: "form-body",
  props: {
    value: {
      required: true,
      type: Object,
    },
    form: {
      required: true,
    },
    depth: {
      type: Number,
      default() {
        return 1;
      },
    },
    mode: {
      required: true,
    },
    readonly: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
  },
  model: {
    prop: "value",
    event: ["change"],
  },
  components: {
    viewPad,
  },
  data() {
    return {
      dirty: false,
      formInstance: null,
      currentValue: {},
      temp: {},
      bodyMode: this.mode,
      myName: "formBody",
    };
  },
  async created() {
    this.currentValue = this.value;
    if (typeof this.form === "string") {
      // todo 要去读取一下
    } else {
      this.formInstance = this.form;
    }
    let params = await scriptUtils.beforeLoad(this.formInstance, this.value, this.bodyMode);
    this.$set(this.bodyMode, "params", params);
    scriptUtils.onLoad(this.formInstance, this.value, this.bodyMode);
  },
  methods: {
    getMode(action) {
      let mode = JSON.parse(JSON.stringify(this.mode));
      if (mode.type == "edit") {
        mode.id = this.value.id;
      }
      mode.action = action;
      return mode;
    },
    $validate(action) {
      return new Promise((resolve, reject) => {
        let left = this.formInstance.elements.length;
        let result = true;
        if (this.formInstance.elements == null || this.formInstance.elements.length == 0) {
          let mode = this.getMode(action);
          scriptUtils.formValidate(this.formInstance, this.currentValue, mode).then((v) => {
            resolve(v)
          }).catch((e) => {
            reject({
              noticeMode: 'form',
              message: e
            });
          })
        } else {
          for (let element of this.formInstance.elements) {
            // WTF
            // 官方解释： 当 v-for 用于元素或组件的时候，引用信息将是包含 DOM 节点或组件实例的数组
            let arr = this.$refs[element.name];
            let item = arr[0];
            item.$validate().then((valid) => {
              result = result && valid;
              left--;
              if (left == 0) {
                if(result) {
                  let mode = this.getMode(action);
                  scriptUtils.formValidate(this.formInstance, this.currentValue, mode).then((v) => {
                    resolve(v)
                  }).catch((e) => {
                    reject({
                      noticeMode: 'form',
                      message: e
                    });
                  })
                } else {
                  reject()
                }
              }
            }).catch((err) => {
                reject(err);
              });
          }
        }
      });
    },
    beforeSubmit(action) {
      return new Promise((resolve, reject) => {
        let mode = this.getMode(action);
        let user = this.$store.state.user;
        scriptUtils.beforeValidate(this.formInstance, this.value, mode);
        this.$validate(action).then(valid => {
          if (valid) {
            scriptUtils.beforeSubmit(this.formInstance, this.value, mode);
            resolve(true);
          } else {
            reject(valid);
          }
        }).catch((err) => {
          reject(err);
        });
      });
    },
    $afterSave(id, options) {
      console.log("🚀form body ~ $afterSave ~ options:", options)
      if (this.formInstance.elements != null && this.formInstance.elements.length > 0) {
        for (let element of this.formInstance.elements) {
          // WTF
          // 官方解释： 当 v-for 用于元素或组件的时候，引用信息将是包含 DOM 节点或组件实例的数组
          let arr = this.$refs[element.name];
          let item = arr[0];
          item.$afterSave(id, options);
        }
      }
    },
    onDirty() {
      this.$pageDirty = true;
      this.$emit("dirty", true);
    },
    resetValidateForm() {
      for (let element of this.formInstance.elements) {
        let arr = this.$refs[element.name];
        let item = arr[0];
        item.$validate().catch((err) => {
          console.log(err);
        });
      }
    },
  },
  watch: {
    value: {
      handler(val) {
        this.currentValue = val;
      },
      deep: true,
    },
    currentValue: {
      handler(val) {
        this.$emit("change", val);
      },
      deep: true,
    },
  },
  computed: {
  },
};
