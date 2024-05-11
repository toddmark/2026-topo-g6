<template>
  <hite-select v-model="iValue" :options="options" clearable :readonly="readonly" :multiple="multiple" filterable>
    <slot></slot>
  </hite-select>
</template>
<script>
import metricsService from '@/api/monitor/metricsService.js';

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    meta: {
      type: String,
      require: true,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
    },
    readonly: {
      type: Boolean,
      default: false
    },
    filterItems: {
      type: Function,
      default: ()=>true
    },
  },
  data() {
    return {
      iValue: this.value,
      options: []
    }
  },
  watch: {
    meta: {
      handler(val) {
        this.loadIndicator(val);
      },
      immediate: true,
    },
    value: {
      handler(val) {
        this.iValue = val;
      },
    },
    iValue: {
      handler(val) {
        this.$emit('change', val)
        this.emitLoad();
      },
    },
  },
  methods: {
    loadIndicator(meta) {
      if (meta != null && meta != "") {
        const config = { pageNum: 1, pageSize: 10000, selectClass: meta }
        if (this.type == "collection" || this.type == "struct") {
          config.filters = [this.__newFilter({column: "type", comparison: "EQ", params: this.type})];
        }
        metricsService.queryMetricsList(config, true).then(res => {
          if (res.status == 200) {
            this.options.splice(0, this.options.length);
            for (let ind of res.data.rows) {
              if(!ind.items || !ind.items.length){
                continue;
              }
              ind.items = ind.items.filter(this.filterItems);
              if(ind.items.length) {
                this.options.push({value: ind.name, label: ind.label, indicator: ind});
              }
            }
            this.emitLoad(true);
          } else {
            this.$error("加载指标失败", res);
          }
        }).catch(err => {
          this.$error("加载指标失败", err);
        })
      }else{
        this.options.splice(0, this.options.length);
      }
    },
    emitLoad(first){
      if(this.iValue != null && this.iValue != ""){
        if(this.multiple == true){
        }else{
          for(let o of this.options){
            if(this.iValue == o.value){
              this.$emit("load", o.indicator, first);
              break;
            }
          }
        }
      } else { // 清空
        this.$emit("load", null, first);
      }
    }
  },
}
</script>

