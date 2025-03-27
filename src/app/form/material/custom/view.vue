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
      @dirty="setDirty"
    ></component>
    <span v-if="element.parameters.mode === 'html'" v-html="html" @click="onClick"></span>
  </div>
</template>
<script>
import Vue from "vue";
import mixins from "../mixins.js";
import scriptUtils from "../../service/scriptUtils";
import viewMixins from '../viewMixins.js';

export default {
  mixins: [mixins, viewMixins],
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
    onClick(){
      scriptUtils.elementScript(this.element, this.form, "click", null, null, null, this.data, this.mode);
    },
    bubbling(action, info) {
      this.$emit("action", action, info);
    },
    $afterSave(id, options) {
      console.log("🚀view.vue ~ $afterSave ~ options:", options)
      console.log(0)
      if (this.element.parameters.mode == "component") {
        if (this.$refs.custom.$afterSave != null) {
          console.log(1)
          this.$refs.custom.$afterSave(id, options);
        }
      }
    },
    $validate() {
      return new Promise((resolve, reject) => {
        if (this.element.parameters.mode == "component" && this.$refs.custom.$validate != null) {
          this.$refs.custom.$validate().then(valid => {
            resolve(valid)
          }).catch(err => {
            reject(err)
          })
        } else {
          resolve(true);
        }
      });
    },
  },
  created() {},
  mounted() {
    if (this.element.parameters.mode == "vue") {
      let code = this.code;
      let myRouter = this.$router;
      let bubbling = this.bubbling;
      var MyComponent = Vue.extend({
        template: code,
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
    }else{

    }
  },
  computed: {
    html() {
      if (this.data != null) {
        let data = this.data;
        let result = this.element.parameters.code;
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
