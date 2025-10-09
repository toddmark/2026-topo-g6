<template>
  <el-form label-width="60px" v-loading="loading">
    <el-form-item label="标识">
      <el-input v-model="element.name"></el-input>
    </el-form-item>
    <el-form-item label="名称">
      <label-setting v-model="element" :form="form"></label-setting>
    </el-form-item>
    <el-form-item label="权限">
      <el-checkbox v-model="element.readonly">只读</el-checkbox>
      <el-checkbox v-model="element.hidden">隐藏</el-checkbox>
    </el-form-item>
    <el-form-item label="描述">
      <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
    <el-form-item label="必填">
      <hite-switch v-model="element.parameters.required"></hite-switch>
    </el-form-item>
    <el-form-item label="关联字段">
      <property-select v-model="element.property" :meta-class="metaClass" :meta-template="metaTemplate"
        :type="propertyType" @change="onPropertyChange"></property-select>
    </el-form-item>
    <template v-if="isShowEnumSelect">
      <el-form-item label="枚举标识">
        <hite-select v-model="element.parameters.enum" :disabled="element.parameters.dataType === 'ENUM'" clearable :options="filteredEnum" @change="changeHandle"></hite-select>
      </el-form-item>
      <div v-if="this.element.parameters.enum != ''"
        style="border: 1px solid var(--static-table-wrapper-border-color)">
        <hite-static-table ref="table" :value="enumOptions" :config="tableConfigEnum" readonly>
          <template slot-scope="scope" slot="row">
            <div>
              <hite-button v-if="scope.row.isSelected == true" size="mini" type="text" :icon="'el-icon-star-on'"
                :label="'默认值选中'" @click="selectFirst(scope.row)"></hite-button>
              <hite-button v-else size="mini" type="text" :icon="'el-icon-star-off'" :label="'默认值未选中'"
                @click="selectFirst(scope.row)"></hite-button>
            </div>
          </template>
        </hite-static-table>
      </div>
      <div v-else>
        <div class="a-wrapper">
          <a @click="createOption" style="margin-left: 12px; color: #39adff">
            <svg-icon icon-class="add" style="width: 14px; height: 14px" class-name="add" /><span
              style="margin-left: 4px; font-size: 14px;">新增</span></a>
        </div>
        <hite-static-table ref="table" :value="element.parameters.options" :config="tableConfig" isUuidAsKey @change="onOptionsChange">
          <template slot-scope="scope" slot="row">
            <div>
              <hite-button v-if="scope.row.isSelected == true" size="mini" type="text" :icon="'el-icon-star-on'"
                :label="'默认值选中'" @click="optionFirst(scope.row)"></hite-button>
              <hite-button v-else size="mini" type="text" :icon="'el-icon-star-off'" :label="'默认值未选中'"
                @click="optionFirst(scope.row)"></hite-button>
            </div>
          </template>
        </hite-static-table>
      </div>
    </template>
    <el-form-item label="校验">
      <el-select v-model="element.parameters.validator" placeholder="请选择">
        <el-option v-for="item in validatorOptions" :key="item.value" :label="item.label" :value="item.value">
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item label="正则表达式" v-if="element.parameters.validator == 'pattern'">
      <el-input textType="textarea" v-model="element.rules.currentValue[1].pattern"
        :autosize="{ minRows: 2, maxRows: 4 }"></el-input>
    </el-form-item>
    <el-form-item label="提示信息" v-if="element.parameters.validator == 'pattern'">
      <el-input textType="textarea" v-model="element.rules.currentValue[1].message" autosize></el-input>
    </el-form-item>
  </el-form>
</template>

<script>
import { getObject } from "@/utils/index";
import labelSetting from "../../item/labelSetting.vue";
import propertySelect from "../../item/propertySelect.vue";
import mixins from "../settingMixins.js";
import { getMeta } from "./utils/request";
export default {
  name: "MaterialSettingSelect",
  mixins: [mixins],
  components: { propertySelect, labelSetting },
  props: {
    element: {
      type: Object,
    },
    metaTemplate: {},
    metaClass: {},
    form: {},
  },
  data() {
    return {
      default: 0,
      propertyType: { "STRING": "true", "INTEGER": "true", "ENUM": "true", "IP": "true" },
      //typeOptions: [string,number,enum三种],
      validatorOptions: [{ value: "none", label: "不校验" }, { value: "pattern", label: "正则表达式" }],

      //options: [],
      tableConfig: {
        dragRow: true,
        selectMode: false,
        columns: [
          { name: "default", label: "默认值", type: 'template', width: 82, widthFixed: true },
          { name: "label", label: "选项名称", width: 40, type: 'input', sortable: false },
          { name: "value", label: "选项值", width: 40, type: 'input', sortable: false }],
        operation: {
          width: 55,
          actions: [
            { name: "delete", label: "删除", icon: "delete", act: this.delOption },
          ]
        },
        sort: {},
      },
      allEnum: [],
      enumOptions: [],
      dictionaryCache: {},
      tableConfigEnum: {
        selectMode: false,
        columns: [{ name: "default", label: "默认值", type: 'template', width: 40 },
        { name: "label", label: "选项名称", width: 100, type: 'input', sortable: false },
        { name: "value", label: "选项值", width: 100, type: 'input', sortable: false }],
        operation: {
          actions:
            [],
          sort: {},
        }
      },
      loading: false,
    };
  },
  computed: {
    // 当前关联字段的数据类型
    dataType() {
      // 是否为字符串、整数、枚举类型
      const parameters = getObject(this.element?.parameters);
      const { dataType } = parameters;
      return dataType;
    },
    // 是否显示枚举标识
    isShowEnumSelect() {
      const includesDataTypes = ["STRING", "INTEGER", "ENUM"];
      return includesDataTypes.includes(this.dataType);
    },
    // 枚举标识 选项
    filteredEnum() {
      // 根据数据类型过滤枚举
      const enumDataType2DictDataType = {
        "STRING": "string",
        "INTEGER": "number",
      }

      const dictDataType = enumDataType2DictDataType[this.dataType];

      if (!dictDataType) return this.allEnum;

      return this.allEnum.filter((item) => this.dictionaryCache[item.name].dataType === dictDataType);
    },
  },
  created() {
    this.dictionaryCache = this.$store.getters.dictionaryInfo
    for (let k of Object.keys(this.dictionaryCache)) {
      const v = this.dictionaryCache[k];
      const enumItem = {
        ...v,
        label: `${v.label}(${v.name})`,
      };
      this.allEnum.push(enumItem);
    }
    if (this.element.parameters.enum != "" && this.element.parameters.enum != undefined) {
      this.enumOptions = []
      for (let k of this.dictionaryCache[this.element.parameters.enum].options) {
        this.enumOptions.push({ label: k.label, value: k.value, isSelected: false })
      }
    }
  },
  watch: {
    //针对同一个组件select_ntHHBZ的监视，所以enum和options都可以放值
    "element.parameters.dataType": {
      deep: true,
      handler: function (val) {
      },
    },
    "element.property": {
      deep: true,
      immediate: true,
      handler(val) {
      },
    },
    "element.parameters.enum": {
      deep: true,
      immediate: true,
      handler(val) {
        if (this.element.parameters.dataType == "ENUM" && val != undefined && val != "") {
          this.dictionaryCache = this.$store.getters.dictionaryInfo
          this.enumOptions = []
          for (let k of this.dictionaryCache[val].options) {
            this.enumOptions.push({ label: k.label, value: k.value, isSelected: false })
          }
        }
      },
    },
  },
  methods: {
    onOptionsChange(val) {
      this.element.parameters.options = val;
    },
    changeHandle(val) {
      this.enumOptions = []

      if (!this.dictionaryCache[val]) {
        return;
      }

      for (let k of this.dictionaryCache[val].options) {
        this.enumOptions.push({ label: k.label, value: k.value, isSelected: false })
      }
    },
    optionFirst(row, index) {
      this.element.parameters.defaultValue = ""
      row.isSelected = !row.isSelected
      if (row.isSelected) {
        for (let v of this.element.parameters.options) {
          v.isSelected = false
        }
        row.isSelected = true
        this.element.parameters.defaultValue = row.value
      }
    },
    selectFirst(row, index) {
      this.element.parameters.defaultValue = ""
      row.isSelected = !row.isSelected
      if (row.isSelected) {
        for (let v of this.enumOptions) {
          v.isSelected = false
        }
        row.isSelected = true
        this.element.parameters.defaultValue = row.value
      }
    },
    delOption(row, index) {
      this.element.parameters.options.splice(index, 1)
    },
    createOption() {
      this.default += 1
      if (this.element.parameters.dataType == 'NUMBER') {
        this.element.parameters.options.push({ label: "label" + this.default, value: this.default, isSelected: false })
      }
      else {
        this.element.parameters.options.push({ label: "label" + this.default, value: "value" + this.default, isSelected: false })
      }
    },
    async onPropertyChange(val, property) {
      if (this.element.id == null) {
        this.element.label = property.label
      }
      this.element.parameters.dataType = property.dataType

      if (property.dataType === "ENUM") {
        this.loading = true
        const { success, data, message } = await getMeta({ name: this.metaClass });
        this.loading = false

        if (!success) {
          this.$errorTip(message)
          return
        }

        const reqProperty = getObject(data.properties[property.name])
        const settings = getObject(reqProperty.settings)

        if (settings.enum) {
          this.element.parameters.enum = settings.enum
        }
      } else {
        // 如果当前选中的枚举不在枚举选项中，清空枚举
        const isCurrentEnumInFilteredEnum = this.filteredEnum.some((item) => item.name === this.element.parameters.enum);

        // 如果当前选中的枚举不在枚举选项中，清空枚举
        if (!isCurrentEnumInFilteredEnum) {
          this.element.parameters.enum = ""
        }
      }
    }
  },
};
</script>

<style lang="scss" scoped></style>
