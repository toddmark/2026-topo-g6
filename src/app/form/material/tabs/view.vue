<template>
  <el-tabs v-model="ac" :tab-position="tabPosition" :type="element.parameters.type == 'card'? 'card': element.parameters.type == 'border-card'? 'border-card': undefined" :class="['tabs-view', { 'header-center': !element.parameters.type || element.parameters.type == 'default' }]" >
    <el-tab-pane :key="index" v-for="(child, index) in element.children" :label="child.label" :name="child.name">
      <form-tab-view v-if="ac == child.name" v-model="value" :mode="mode" :element="child" :form="form" :temp="temp" :in-sight="true" :readonly="readonly">
      </form-tab-view>
      <form-tab-view v-else v-model="value" :mode="mode" :element="child" :form="form" :temp="temp" :in-sight="false" :readonly="readonly">
      </form-tab-view>
    </el-tab-pane>
  </el-tabs>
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
      defaultExpand: "expand",
      shell: {
        currentValue: null,
      },
      ac: "tab_first"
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
        let v = this.$refs.control_view;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
              resolve(valid);
            })
            .catch((err) => {
              reject(err);
            });
        } else {
          resolve(true);
        }
      });
    },
  },
  computed: {
    tabPosition(){
      if(this.element.parameters.position == 'left'){
        return "left"
      }
      return "top";
    }
  },
};
</script>
