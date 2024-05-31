<template>
  <div v-if="comparison != 'IS_N' && comparison != 'IS_NN'">
    <template v-if="calcColumn.type === 'ENUM'">
      <hite-select v-model="current" :enum="calcColumn.enum" :options="calcColumn.options" v-if="!readonly" first></hite-select>
      <hite-enum v-model="current" :enum="calcColumn.enum" v-else> </hite-enum>
    </template>
    <template v-else-if="calcColumn.type === 'META'">
      <resource-meta v-model="current" :disabled="readonly"></resource-meta>
    </template>
    <template v-else-if="calcColumn.type === 'BOOLEAN'">
      <hite-select v-model="current" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]" first
        v-if="!readonly">
      </hite-select>
      <hite-enum v-model="current" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]" v-else>
      </hite-enum>
    </template>
    <template v-else-if="calcColumn.type === 'DATE'">
      <el-date-picker v-if="comparison == 'BT'" v-model="current" range-separator="至" :disabled="readonly"
        type="datetimerange">
      </el-date-picker>
      <el-date-picker v-else v-model="current" value-format="yyyy-MM-dd HH:mm:ss" :disabled="readonly" type="datetime">
      </el-date-picker>
    </template>
    <template v-else>
      <el-input v-model="current" v-if="comparison == 'BT' || !readonly" :readonly="readonly"></el-input>
      <span style="color: var(--basic-font-color)" v-else>{{ current }}</span>
    </template>
  </div>
</template>

<script>
import resourceMeta from '@/app/components/meta/resource/index.vue'
import { getObject } from "@/utils/index";

export default {
  name: "HiteFilterParam",
  inheritAttrs: false,
  components: {
    resourceMeta
  },
  model: {
    prop: ["value"],
    event: ["input"],
  },
  props: {
    value: {
    },
    comparison: {
      required: true
    },
    column: {
      type: Object,
    },
    readonly: {
      type: Boolean,
      default() {
        return false;
      }
    },
  },
  data() {
    return {
    }
  },
  created() {
  },
  mounted() {
  },
  methods: {
    refresh() {
      console.log("param refresh:" + this.column);
    }
  },
  watch: {
    column: {
      handler(val) {
        this.refresh();
      },
      immediate: true
    },
    comparison: {
      handler(val) {
        this.refresh();
      },
      immediate: true
    },
  },
  computed: {
    current: {
      get() {
        return this.value
      },
      set(value) {
        this.$emit('input', value);
      }
    },
    calcColumn: {
      get() {
        const column = getObject(this.column);
        return column;
      },
      set(value) {
      },
    },
  }
}

</script>