<template>
  <div style="flex: 2; overflow: hidden; text-overflow: ellipsis;" :class="{ 'left-border': showHeader }">
    <template v-if="data.comparison != 'IS_N' && data.comparison != 'IS_NN'">
      <template v-if="data.type === 'enum'">
        <hite-select v-model="data.params" :enum="data.enum" v-if="!readonly"></hite-select>
        <hite-enum v-model="data.params" :enum="data.enum" v-else> </hite-enum>
      </template>
      <template v-else-if="data.type === 'meta'">
        <resource-meta v-model="data.params" :disabled="readonly"></resource-meta>
      </template>
      <template v-else-if="data.type === 'boolean'">
        <hite-select v-model="data.params" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]"
          v-if="!readonly">
        </hite-select>
        <hite-enum v-model="data.params" :options="[{ value: true, label: '是' }, { value: false, label: '否' }]" v-else>
        </hite-enum>
      </template>
      <template v-else-if="data.type === 'DATE'">
        <el-date-picker v-if="data.comparison == 'BT'" v-model="data.params" range-separator="至" :disabled="readonly"
          type="datetimerange">
        </el-date-picker>
        <el-date-picker v-else v-model="data.params" value-format="yyyy-MM-dd HH:mm:ss" :disabled="readonly"
          type="datetime">
        </el-date-picker>
      </template>
      <template v-else>
        <el-input v-model="data.params" v-if="!readonly"></el-input>
        <span style="color: var(--basic-font-color)" v-else>{{ data.params }}</span>
      </template>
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
  model: {
    prop: 'value',
    event: "change"
  },
  props: {
    value: {
      type: Object
    },
    column: {
      type: Object,
      required: true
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
      type: "STRING"
    }
  },
  created() {
  },
  mounted() {
  },
  methods: {
  },
  watch: {
    column(val){
      
    }
  },
  computed: {
  }
}

</script>