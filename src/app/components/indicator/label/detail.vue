<template>
  <div class="indicator-detail">
    <hite-form
      :model="form"
      label-position="right"
      label-width="120px"
      ref="form"
      class="content-form"
    >
      <hite-collapse>
        <hite-collapse-item title="基本信息" name="1">
          <main class="content">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="指标标识" prop="name">
                  <hite-input
                    v-model="form.name"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="标记" label-width="60px">
                  <hite-select
                    v-model="form.flag"
                    enum="system_flag"
                    disabled
                  ></hite-select>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="指标名称" prop="label">
                  <hite-input
                    v-model="form.label"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="来源" label-width="60px" prop="resourceClass">
                  <resource-meta
                    v-model="params.selectClass"
                    disabled
                  ></resource-meta>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="指标分类" prop="type">
                  <hite-select
                    v-model="form.type"
                    enum="monitor_indicator_type"
                    disabled
                  ></hite-select>
                </hite-form-item>
              </hite-col>
            </hite-row>
            <hite-row>
              <hite-col>
                <hite-form-item label="描述" prop="description">
                  <hite-input
                    v-model="form.description"
                    type="textarea"
                    readonly="readonly"
                  ></hite-input>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-collapse-item>
        <hite-collapse-item title="指标项" name="2">
          <main class="content">
            <hite-form-item label="指标项" prop="items">
              <div>
                <hite-static-table
                  ref="table"
                  :readonly="true"
                  :value="form.items"
                  :config="
                    form.type == 'struct' ? tableConfig : tableConfigCollection
                  "
                >
                  <template v-slot:row="scope">
                    <hite-enum
                      v-if="scope.column.name === 'dataType'"
                      v-model="scope.row.dataType"
                      enum="monitor_indicator_data_type"
                    ></hite-enum>
                    <hite-enum
                      v-if="scope.column.name === 'isCounter'"
                      v-model="scope.row.isCounter"
                      :options="is_counter_options"
                    ></hite-enum>
                    <hite-select
                      v-if="scope.column.name === 'unit'"
                      v-model="scope.row.unit"
                      :enum="'monitor_indicator_unit'"
                      disabled
                    ></hite-select>
                    <enum-select
                      v-if="
                        scope.column.name === 'dict' &&
                        scope.row.dataType == 'enum'
                      "
                      v-model="scope.row.dict"
                      disabled
                    ></enum-select>
                    <hite-checkbox
                      v-if="scope.column.name == 'isKey'"
                      v-model="scope.row.isKey"
                      disabled
                    ></hite-checkbox>
                    <hite-checkbox
                      v-if="scope.column.name == 'isConfig'"
                      v-model="scope.row.isConfig"
                      disabled
                    ></hite-checkbox>
                    <hite-checkbox
                      v-if="scope.column.name == 'isPerformance'"
                      v-model="scope.row.isPerformance"
                      disabled
                    ></hite-checkbox>
                  </template>
                </hite-static-table>
              </div>
            </hite-form-item>
          </main>
        </hite-collapse-item>
      </hite-collapse>
    </hite-form>
  </div>
</template>
<script>
import resourceMeta from "@/app/components/meta/resource/index.vue";
import enumSelect from "@/app/components/enum/select";
import metricsService from "@/api/monitor/metricsService.js";
import { getTableConfig, getTableConfigCollection } from "./utils/config";

export default {
  name: "IndicatorDetail",
  components: { resourceMeta, enumSelect },
  props: {
    params: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      form: {
        name: "",
        flag: "",
        label: "",
        type: "",
        description: "",
        items: [],
      },
      tableConfig: getTableConfig(),
      tableConfigCollection: getTableConfigCollection(),
    };
  },
  created() {
    this.getDetail();
  },
  methods: {
    getDetail() {
      const { id, selectClass } = this.params;

      return metricsService.getMetrics(id).then((res) => {
        if (res.status == 200) {
          this.form = res.data;
          if (this.form.resourceClass != selectClass) {
            this.form.flag = "1";
            if (this.form.items && this.form.items.length > 0) {
              this.form.items.forEach((item) => {
                item.flag = "1";
              });
            }
          }
        } else {
          this.$errorTip(res.message);
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.indicator-detail {
  .content {
    padding-top: 15px;
  }
}
</style>
