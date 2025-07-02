<template>
  <el-row :style="localStyle">
    <el-col v-for="(child, index) in element.children" :key="child.name" :span="localParameters.columns == 1 ? 24 : 12">
      <view-pad v-model="shell.currentValue" :mode="mode" :element="child" :form="form" :temp="temp" :ref="child.name" :readonly="readonly" @finishInitData="$emit('finishInitData')" @dirty="setDirty">
      </view-pad>
    </el-col>
  </el-row>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import viewPad from "@/app/form/pad/view.vue";

export default {
  mixins: [mixins, viewMixins],
  components: { viewPad },
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {},
    element: {
      required: false,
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
      shell: {
        currentValue: null,
      },
    };
  },
  created() {
    this.setCurrentValue(this.value);
  },
  watch: {
    value(val) {
      this.setCurrentValue(val);
    },
    "shell.currentValue": {
      handler(val) {
        this.$emit("change", val);
      }
    },
  },
  methods: {
    setCurrentValue(val) {
      this.shell.currentValue = val;
    },
    onFocus(event) {
      this.$emit("focus", event);
    },
    onBlur(event) {
      this.$emit("blur", event);
    },
    $validate() {
      return new Promise((resolve, reject) => {
        let left = this.element.children.length;
        let result = true;
        for (let child of this.element.children) {
          // WTF 官方解释： 当 v-for 用于元素或组件的时候，引用信息将是包含 DOM 节点或组件实例的数组
          let item = this.$refs[child.name][0];
          item.$validate().then((valid) => {
            result = result && valid;
            left--;
            if (left == 0) {
              resolve(result);
            }
          }).catch((err) => {
            console.log(err);
            reject(err);
          });
        }
      });
    },
    $afterSave(id) {
      for (let child of this.element.children) {
        // WTF 官方解释： 当 v-for 用于元素或组件的时候，引用信息将是包含 DOM 节点或组件实例的数组
        let item = this.$refs[child.name][0];
        item.$afterSave(id);
      }
    },
  },
  computed: {
    localStyle() {
      if(this.element != null && this.element.style != null){
        return this.element.style;
      }else{
        return { padding: '0px'};
      }
    },
  },
};
</script>
