<template>
  <div>
    <component
      ref="custom"
      v-if="element.parameters.mode === 'component'"
      :is="element.parameters.component"
      :element="element"
      :mode="mode"
      :form="form"
      :data="data"
      :readonly="readonly"
    ></component>
    <span v-if="element.parameters.mode === 'html'" v-html="html"></span>
  </div>
</template>
<script>
import Vue from "vue";
import mixins from "../mixins.js";

export default {
  mixins: [mixins],
  props: {
    element: {
      required: false,
    },
    mode: {
      required: false,
    },
    form: {
      required: false,
    },
    data: {},
    inSight: {
      type: Boolean,
      default: true,
    },
    hidden: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
    readonly: {
      type: Boolean,
      default: function () {
        return false;
      },
    },
  },
  data() {
    let id = this.randomName(8);
    return {
      customId: id,
    };
  },
  watch: {
    value(val) {},
  },
  methods: {
    bubbling(action, info) {
      this.$emit("action", action, info);
    },
    $afterSave(id) {
      console.log(0)
      if (this.element.parameters.mode == "component") {
        if (this.$refs.custom.$afterSave != null) {
          console.log(1)
          this.$refs.custom.$afterSave(id);
        }
      }
    },
    $validate() {
      return new Promise((resolve, reject) => {
        resolve(true);
      });
    },
  },
  created() {},
  mounted() {
    if (this.element.parameters.mode == "vue") {
      let html = this.html;
      let myRouter = this.$router;
      let bubbling = this.bubbling;
      var MyComponent = Vue.extend({
        template: html,
        methods: {
          jump(name, query, params) {
            let rt = {
              name: name,
              query: query,
              params: params,
            };
            myRouter.push(rt);
          },
          runScript(action, info) {
            bubbling(action, info);
          },
        },
      });
      var component = new MyComponent().$mount();
      document.getElementById(this.customId).appendChild(component.$el);
    }
  },
  computed: {
    html() {
      if (this.data != null) {
        let data = this.data;
        let result = this.element.parameters.html;
        let ks = Object.keys(data);
        for (let k of ks) {
          let place = "\\$\\{" + k + "\\}";
          result = result.replace(new RegExp(place, "gm"), data[k]);
        }
        result.replace("\\'null\\'", "\\'\\'");
        return result;
      } else {
        return this.element.parameters.text;
      }
    },
  },
};
</script>
