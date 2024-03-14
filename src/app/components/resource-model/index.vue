<template>
  <hite-select v-model="data" :options="options" :multiple="multiple" :readonly="readonly" :disabled="disabled">
  </hite-select>
</template>
<script>
import service from "@/api/monitor/modelService.js";
import { load } from "jszip/lib/object";

export default {
  components: {},
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    type: {
      type: String,
      require: false,
      default: 'network'
    },
    manufacturer: {
      type: String,
      require: true,
    },
    multiple: {
      type: Boolean,
      require: false,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    let data = this.value;
    if (this.multiple) {
      if (this.value == null || this.value == "") {
        data = []
      } else {
        data = this.value.split(",");
      }
    }
    return {
      data: data,
      options: []
    };
  },
  created() {
    this.load();
  },
  watch: {
    value: {
      handler(val) {
        if (this.multiple) {
          if (val == null || val == "") {
            this.data = [];
          } else {
            this.data = val.split(",");
          }
        } else {
          this.data = val;
        }
      },
      deep: true
    },
    data: {
      handler(val) {
        if (this.multiple) {
          if (val == null || val.length == 0) {
            this.$emit("change", "");
          } else {
            let res = val.join(",");
            this.$emit("change", res)
          }
        } else {
          this.$emit("change", val);
        }
      },
      deep: true
    },
    manufacturer() {
      this.load();
    },
  },
  methods: {
    load() {
      this.init = false;
      this.options.splice(0, this.options.length);
      if(this.manufacturer != null && this.manufacturer != ""){
        service.list(this.manufacturer).then(res => {
          if (res.status == 200) {
            for (let item of res.data) {
              if (item.children != null && item.children.length > 0) {
                for (let child of item.children) {
                  this.options.push({ value: item.name + "/" + child.name, label: child.label });
                }
              } else {
                this.options.push({ value: item.name, label: item.label });
              }
            }
            this.init = true;
          } else {
            this.$error("读取型号失败", res)
          }
        }).catch(err => {
          this.$error("读取型号失败", err)
        })
      }
    }
  }
}
</script>
