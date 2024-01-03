<template>
  <div class="indicator-select">
    <el-cascader
      v-model="casValue"
      :options="indicatorOptions"
      :disabled="disabled"
      clearable
      :readonly="readonly"
      separator=""
      :props="cascaderProps"
      :show-all-levels="true"
      @change="valuesChange"
    >
      <template slot-scope="{ data }">
        <span>{{ data.label != null && data.label != ''? data.label.slice(1, data.label.length - 1): '' }}</span>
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
    readonly: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    indicatorKey: {
      type: String,
      default: "name",
    },
    indicatorItemKey: {
      type: String,
      default: "name",
    },
  },
  data() {
    return {
      casValue: [],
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
        this.casValue = val;
      },
      immediate: true,
    },
  },
  methods: {
    getMetricsList() {
      const config = { filters: [], pageNum: 1, pageSize: 10000, sort: { column: "updatedTime", order: "desc" }, selectClass: this.meta }
      return metricsService.queryMetricsList(config, true).then(res => {
        if(res.status == 200) {
          this.indicatorOptions = []
          const indicatorList = res.data.rows
          if(indicatorList && indicatorList.length > 0) {
            this.indicatorOptions = indicatorList.filter(ic => ic.items && ic.items.length > 0 && ic.items.filter(im => im.isPerformance && im.dataType != 'string' && im.dataType != 'enum' && im.dataType != 'timetick').length > 0).map(i => ({
              label: '[' + i.label + ']',
              value: i[this.indicatorKey],
              params: i,
              children: i.items && i.items.length > 0? i.items.filter(im => im.isPerformance && im.dataType != 'string' && im.dataType != 'enum' && im.dataType != 'timetick').map(item => ({
                label: '[' + item.label + ']',
                value: item[this.indicatorItemKey],
                params: item
              })): []
            }))
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    valuesChange(val) {
      this.$emit('input', val)
      let res = JSON.parse(JSON.stringify(val))
      if(val && val.length > 0) {
        const indicator = this.indicatorOptions.find(i => i.value == val[0])
        if(indicator) {
          res[0] = indicator.params
          if(indicator.children != null && indicator.children.length > 0 && val.length > 1) {
            const indicatorItem = indicator.children.find(c => c.value == val[1])
            if(indicatorItem) {
              res[1] = indicatorItem.params
            }
          }
        }
      }
      this.$emit('change', res)
    }
  }
}
</script>


