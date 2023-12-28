<template>
  <div v-if="comparison != 'IS_N' && comparison != 'IS_NN'">
    <template v-if="column != null">
      <template v-if="column.type === 'ENUM'">
        <hite-select v-model="value" :enum="column.enum" :options="column.options" v-if="!readonly" first></hite-select>
        <hite-enum v-model="value" :enum="column.enum" v-else> </hite-enum>
      </template>
      <template v-else-if="column.type === 'META'">
        <resource-meta v-model="value" :disabled="readonly"></resource-meta>
      </template>
      <template v-else-if="column.type === 'BOOLEAN'">
        <hite-select v-model="value" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]" first
          v-if="!readonly">
        </hite-select>
        <hite-enum v-model="value" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]" v-else>
        </hite-enum>
      </template>
      <template v-else-if="column.type === 'DATE'">
        <el-date-picker v-if="comparison == 'BT'" v-model="value" range-separator="至" :disabled="readonly"
          type="datetimerange">
        </el-date-picker>
        <el-date-picker v-else v-model="value" value-format="yyyy-MM-dd HH:mm:ss" :disabled="readonly" type="datetime">
        </el-date-picker>
      </template>
      <template v-else>
        <el-input v-model="current" v-if="!readonly"></el-input>
        <span style="color: var(--basic-font-color)" v-else>{{ current }}</span>
      </template>
    </template>
    <template v-else>
      <el-input v-model="current" v-if="!readonly"></el-input>
      <span style="color: var(--basic-font-color)" v-else>{{ current }}</span>
    </template>
  </div>
</template>

<script>
import resourceMeta from '@/app/components/meta/resource/index.vue'

export default {
  name: "HiteFilterParam",
  components: {
    resourceMeta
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
    }
  }
}

</script>