import formUtils from "@/app/form/service/formUtils";
import scriptUtils from "@/app/form/service/scriptUtils";
import warehouse from "@/app/form/material/warehouse.js";

export default {
  name: "FormPadView",
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    element: {
      required: false,
      type: Object,
    },
    mode: {
      required: true,
    },
    form: {
      required: false,
    },
    temp: {
      required: false,
    },
    depth: {
      type: Number,
      default() {
        return 1;
      },
    },
    inSight: {
      type: Boolean,
      default: true
    },
    readonly: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
    hidden: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
  },
  data() {
    return {
      currentValue: null,
      scriptMap: {},
      tp: null,
      comShow: true
    };
  },
  created() {
    this.currentValue = this.value;
    if (this.scripts != null) {
      this.scriptMap = this.scripts;
    }
  },
  watch: {
    value: {
      handler(val) {
        this.currentValue = val;
      },
      deep: true,
    },
    currentValue(val) {
      this.$emit("change", val);
    },
    "element.parameters.options": {
      handler(val) {
        this.comShow = false
        this.$nextTick(() => {
          this.comShow = true
        })
      },
      deep: true,
    }
  },
  components: {},
  methods: {
    onFocus(event) {
      scriptUtils.elementScript(this.element, this.form, "focus", "", event, this.form.scripts, this.currentValue, this.getMode());
    },
    onBlur(event) {
      scriptUtils.elementScript(this.element, this.form, "blur", "", event, this.form.scripts, this.currentValue, this.getMode());
    },
    onChange(val, content) {
      let mode = this.getMode() // mode中有revalidateBodyForm这个选项，且为真，则change触发后，会重新校验表单
      scriptUtils.elementScript(this.element, this.form, "change", val, content, this.form.scripts, this.currentValue, mode, { vm: this });
      if(mode && mode.revalidateBodyForm) {
        this.revalidateBodyForm()
      }
      this.$emit("dirty", val);
    },
    onDirty() {
        this.$pageDirty = true;
        this.$emit("dirty", true);
    },
    $validate() {
      if (this.$refs.viewpad != null && this.$refs.viewpad.$validate != null && this.localHidden != true) {
        return new Promise((resolve, reject) => {
          this.$refs.viewpad.$validate().then(res => {
            resolve(res);
          }).catch(err => {
            reject(err);
          });
        });
      } else {
        return new Promise((resolve, reject) => {
          resolve(true);
        });
      }
    },
    $afterSave(id, options) {
      if (this.$refs.viewpad != null && this.$refs.viewpad.$afterSave != null && this.localHidden != true) {
        this.$refs.viewpad.$afterSave(id, options);
      }
    },
    getMode(action) {
      let mode = JSON.parse(JSON.stringify(this.mode));
      if (mode.type == "edit") {
        mode.id = this.currentValue.id;
      }
      mode.action = action;
      return mode;
    },
  },
  computed: {
    isGroup() {
      return formUtils.isGroupType(this.element.type);
    },
    view() {
      let config = warehouse.getConfig(this.element.type);
      return config.view;
    },
    localHidden() {
      if (this.hidden == true) {
        return true;
      }

      if (this.element.hidden == true) {
        return true;
      }
      return false;
    },
    localReadonly() {
      if (this.readonly == true) {
        return true;
      }

      if (this.element.readonly == true) {
        return true;
      }
      return false;
    },
  },
};
