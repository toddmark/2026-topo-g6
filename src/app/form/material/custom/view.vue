<template>
<hite-tooltip :tabindex="-1" :disabled="field.description == null || field.description == ''" :content="field.description" :enterable="false" :hide-after="2200" placement="top-end" effect="dark">
    <el-divider v-if="field.properties.displayType=='line'" :content-position="field.properties.textPosition">
      {{field.properties.text}}</el-divider>
    <span v-if="field.properties.displayType=='html'" v-html="html"></span>
    <span v-if="field.properties.displayType=='vue'" :id="customId"></span>
</hite-tooltip>
</template>
<script>
import Vue from "vue";
import mixins from "../mixins.js";

export default {
  mixins: [mixins],
  props: {
    field: {
      required: false,
    },
    formData: {
      default: function () {
        return {};
      },
    },
  },
  data() {
    let id = this.randomName(8);
    return {
      customId: id
    };
  },
  watch: {
    value(val) {},
  },
  methods: {
    bubbling(action, info){
      this.$emit("action", action, info);
    },
    $validate() {
      return new Promise((resolve, reject) => {
        resolve(true);
      });
    },
  },
  created() {},
  mounted() {
    if (this.field.properties.displayType == "vue") {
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
          runScript(action, info){
            bubbling(action, info);
          }
        },
      });
      var component = new MyComponent().$mount();
      document.getElementById(this.customId).appendChild(component.$el);
    }
  },
  computed: {
    html() {
      if (this.formData != null) {
        let data = this.formData;
        let result = this.field.properties.text;
        let ks = Object.keys(data);
        for (let k of ks) {
          let place = "\\$\\{" + k + "\\}";
          result = result.replace(new RegExp(place, "gm"), data[k]);
        }
        result.replace("\\'null\\'", "\\'\\'");
        return result;
      } else {
        return this.field.properties.text;
      }
    },
  },
};
</script>