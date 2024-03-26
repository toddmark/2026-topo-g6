<template>
  <div class="indicator-select">
    <el-cascader v-model="casValue" :options="indicatorOptions" :disabled="disabled" clearable :readonly="readonly"
      separator="" :props="cascaderProps" :show-all-levels="true" @change="valuesChange" popper-class="indicator-cascader">
      <template slot-scope="{ data }">
        <span :class="{'right-arrow': data.children && data.children.length > 0}">{{ data.label != null && data.label != '' ? data.label.slice(1, data.label.length - 1) : '' }}</span>
      </template>
    </el-cascader>
  </div>
</template>
<script>
import metricsService from '@/api/monitor/metricsService.js';

export default {
  model: {
    prop: ["value"],
    event: ["input"],
  },
  props: {
    value: {},
    meta: {
      type: String,
      require: true,
      default: 'Resource'
    },
    limit: {
      type: Object,
    },
    readonly: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
  },
  data() {
    let val = (this.value == null || this.value == "") ? [] : this.value.split(".");
    return {
      casValue: val,
      indicatorOptions: [],
      cascaderProps: {
        checkStrictly: false,
        emitPath: true,
        expandTrigger: 'hover'
      }
    }
  },

  created() {
    this.getMetricsList()
  },
  watch: {
    meta() {
      this.getMetricsList()
    },
    value: {
      handler(val) {
        if (val == null || val == "") {
          this.casValue.splice(0, this.casValue.length);
        } else {
          this.casValue = val.split(".");
        }
      },
    },
  },
  methods: {
    getMetricsList() {
      const config = { filters: [], pageNum: 1, pageSize: 10000, sort: { column: "updatedTime", order: "desc" }, selectClass: this.meta }
      return metricsService.queryMetricsList(config, true).then(res => {
        if (res.status == 200) {
          this.indicatorOptions = []
          const indicatorList = res.data.rows
          if (indicatorList && indicatorList.length > 0) {
            for (let ind of indicatorList) {
              if (this.limit != null) {
                if (this.limit.type != null) {
                  if (ind.type != this.limit.type) {
                    continue;
                  }
                }
              }
              if (ind.items && ind.items.length > 0) {
                let items = [];
                for (let it of ind.items) {
                  if (this.limit != null) {
                    if (this.limit.isPerformance != null) {
                      if (it.isPerformance != this.limit.isPerformance) {
                        continue;
                      }
                    }
                    if (this.limit.ignore != null && this.limit.ignore.length > 0) {
                      if (this.limit.ignore.indexOf(it.dataType) >= 0) {
                        continue;
                      }
                    }
                  }
                  let item = { label: '[' + it.label + ']', value: it.name, params: it }
                  items.push(item);
                }
                if (items.length > 0) {
                  let indicator = { label: '[' + ind.label + ']', value: ind.name, params: ind, children: items };
                  this.indicatorOptions.push(indicator);
                }
              }
            }
          }
          let params = this.loadInfo(this.casValue);
          this.$emit('loaded', params);
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    valuesChange(val) {
      let res = "";
      if (val == null || val.length == 0) {
      } else {
        res = val[0] + "." + val[1];
      }
      this.$emit('input', res);
      this.$parent.$emit('el.form.change')
      let params = this.loadInfo(val);
      this.$emit('change', res, params);
      this.$emit('loaded', params);
    },
    loadInfo(val){
      let params = {};
      if (val && val.length > 0) {
        const indicator = this.indicatorOptions.find(i => i.value == val[0])
        if (indicator) {
          params.indicator = indicator.params
          if (indicator.children != null && indicator.children.length > 0 && val.length > 1) {
            const indicatorItem = indicator.children.find(c => c.value == val[1])
            if (indicatorItem) {
              params.item = indicatorItem.params;
            }
          }
        }
      }
      return params;
    }
  }
}
</script>
<style lang="scss" scoped>
.indicator-cascader {
  .el-cascader-panel {
    .el-cascader-menu .el-cascader-node .el-cascader-node__label {
      >.right-arrow {
        padding-right: 20px;
      }
    }
  }
}
</style>
