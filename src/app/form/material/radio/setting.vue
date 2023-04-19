<template>
  <!-- <div class="dictionaryEdit-container">
  <el-collapse v-model="activeNames">
    <el-collapse-item title="显示" name="display"> -->
      <el-form label-width="70px">
        <el-form-item label="标识">
          <el-input v-model="element.name"></el-input>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="element.label"></el-input>
          <el-slider v-model="element.parameters.labelWidth" :step="10" :min="120" :max="200"></el-slider>
        </el-form-item>
        <el-form-item label="只读">
          <el-switch v-model="element.readonly"></el-switch>
        </el-form-item>
        <el-form-item label="隐藏">
          <el-switch v-model="element.hidden"></el-switch>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
        </el-form-item>
      <!-- </el-form>
    </el-collapse-item>
    <el-collapse-item title="数据" name="data">
      <el-form label-width="70px"> -->
        <!-- <el-form-item label="类型">
          <el-select v-model="element.parameters.dataType" placeholder="请选择">
            <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-form-item> -->
        <el-form-item label="必填">
          <el-switch v-model="element.parameters.required"></el-switch>
        </el-form-item>
        <el-form-item label="关联字段">
          <property-select v-model="element.property" :form-class="formClass" :type="propertyType" @change="onPropertyChange"></property-select>
        </el-form-item>
        <div v-if="this.element.parameters.dataType =='string' || this.element.parameters.dataType =='number'" style="border: 1px solid #20242f">
            <div class="a-wrapper">
              <a
                @click="createOption"
                style="margin-left: 12px; color: #39adff"
              >
                <svg-icon
                  icon-class="add"
                  style="width: 16px; height: 16px"
                  class-name="add"
                /><span style="margin-left: 4px">新增</span></a
              >
            </div>
            <hite-static-table
              ref="table"
              :value="this.element.parameters.options"
              :config="tableConfig"
            >
              <template slot-scope="scope" slot="row">
                <div>
                  <hite-button v-if="scope.row.isSelected == true" 
                  size="mini" type="text" :icon="'el-icon-star-on'" 
                  :label="'默认值选中'" @click="optionFirst(scope.row)"></hite-button>
                  <hite-button v-else 
                  size="mini" type="text" :icon="'el-icon-star-off'" 
                  :label="'默认值未选中'" @click="optionFirst(scope.row)"></hite-button>
                </div>
              </template>
            </hite-static-table>
        </div>
        <el-form-item v-if="this.element.parameters.dataType =='enum'" label="枚举标识">
          <hite-select v-model="element.parameters.enum" :options="allEnum" @change="changeHandle"></hite-select>
        </el-form-item>
        <div v-if="this.element.parameters.dataType =='enum' && this.element.parameters.enum !=''"  style="border: 1px solid #20242f">
          <hite-static-table
            ref="table"
            :value="enumOptions"
            :config="tableConfigEnum"
            readonly
          >
            <template slot-scope="scope" slot="row">
              <div>
                <hite-button v-if="scope.row.isSelected == true" 
                size="mini" type="text" :icon="'el-icon-star-on'" 
                :label="'默认值选中'" @click="selectFirst(scope.row)"></hite-button>
                <hite-button v-else 
                size="mini" type="text" :icon="'el-icon-star-off'" 
                :label="'默认值未选中'" @click="selectFirst(scope.row)"></hite-button>
              </div>
            </template>
          </hite-static-table>
        </div>
        <el-form-item label="校验">
          <el-select v-model="element.parameters.validator" placeholder="请选择">
            <el-option v-for="item in validatorOptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="正则表达式" v-if="element.parameters.validator == 'pattern'">
          <el-input textType="textarea" v-model="element.rules.currentValue[1].pattern" :autosize="{ minRows: 2, maxRows: 4 }"></el-input>
        </el-form-item>
        <el-form-item label="提示信息" v-if="element.parameters.validator == 'pattern'">
          <el-input textType="textarea" v-model="element.rules.currentValue[1].message" autosize></el-input>
        </el-form-item>
      </el-form>
    <!-- </el-collapse-item>
  </el-collapse>
  </div> -->
</template>

<script>
import propertySelect from "../../item/propertySelect.vue";
import mixins from "../settingMixins.js";
export default {
  mixins: [mixins],
  components: {propertySelect},
  props: {
    element: {
      type: Object,
    },
    formClass: {
    },
  },
  data() {
    return {
      default: 0,
      propertyType:{"string":"true","number":"true","enum":"true"},
      //typeOptions: [string,number,enum三种],
      validatorOptions: [{ value: "none", label: "不校验"}, { value: "pattern", label: "正则表达式"}],

      //options: [],
      tableConfig: {
        selectMode: false,
        columns: [
        { name: "default", label: "默认值", type: 'template', width:20},
          { name: "label", label: "选项名称", width: 40, type: 'input', sortable: false },
        { name: "value", label: "选项值", width: 40, type: 'input', sortable: false }],
        operation: {
          width: 140,
          actions: [
          { name: "delete", label: "删除", icon: "account-del", isPermission: 'false', act: this.delOption },
          {
            name: "moveUp", label: "上移", icon: "dictionary-top", isPermission: 'false', act: this.moveUp, validate: (row, index) => {
              if (index == 0) return false
              else return true
            }
          },
          {
            name: "toTop", label: "置顶", icon: "dictionary-upload", isPermission: 'false', act: this.toTop, validate: (row, index) => {
              if (index == 0) return false
              else return true
            }
          },
          {
            name: "moveDown", label: "下移", icon: "dictionary-bottom", isPermission: 'false', act: this.moveDown, validate: (row, index) => {
              if (index == this.element.parameters.options.length - 1) return false
              else return true
            }
          },
          {
            name: "toBottom", label: "置底", icon: "dictionary-download", isPermission: 'false', act: this.toBottom, validate: (row, index) => {
              if (index == this.element.parameters.options.length - 1) return false
              else return true
            }
          }]},
        sort: {},
        stripe: false
      },
      //allEnum: ['1'],
      allEnum: [],
      enumOptions: [],
      dictionaryCache: {},
      tableConfigEnum: {
        selectMode: false,
        columns: [{ name: "default", label: "默认值", type: 'template', width:40},
        { name: "label", label: "选项名称", width: 100, type: 'input', sortable: false },
        { name: "value", label: "选项值", width: 100, type: 'input', sortable: false }],
        operation: {
          actions:           
          [],
        sort: {},
        stripe: false}
      },
    };
  },
  computed: {
  },
  created() { 
    this.dictionaryCache = this.$store.getters.dictionaryInfo
    for (let k of Object.keys(this.dictionaryCache)) {
      this.allEnum.push(k)
    }
    if(this.element.parameters.enum != "" && this.element.parameters.enum != undefined){
      this.enumOptions = []
      for(let k of this.dictionaryCache[this.element.parameters.enum].options){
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
        if(this.element.parameters.dataType == "enum" && val !=undefined && val !=""){
          this.dictionaryCache = this.$store.getters.dictionaryInfo
          this.enumOptions = []
          for(let k of this.dictionaryCache[val].options){
            this.enumOptions.push({ label: k.label, value: k.value, isSelected: false })
          }
        }
      },
    },
  },
  methods: {
    changeHandle(val) {
      this.enumOptions = []
      for(let k of this.dictionaryCache[val].options){
        this.enumOptions.push({ label: k.label, value: k.value, isSelected: false })
      }
    },
    optionFirst(row, index) {
      this.element.parameters.defaultValue = ""
      row.isSelected = !row.isSelected
      if(row.isSelected){
        for(let v of this.element.parameters.options){
          v.isSelected = false
        }
        row.isSelected = true
        this.element.parameters.defaultValue = row.label
      }
    },
    selectFirst(row, index) {
      this.element.parameters.defaultValue = ""
      row.isSelected = !row.isSelected
      if(row.isSelected){
        for(let v of this.enumOptions){
          v.isSelected = false
        }
        row.isSelected = true
        this.element.parameters.defaultValue = row.label
      }
    },
    delOption(row, index) {
      this.element.parameters.options.splice(index, 1)
    },
    createOption() {
      this.default += 1
      if(this.element.parameters.dataType =='number'){
        this.element.parameters.options.push({label:"label"+this.default,value:this.default,isSelected: false})
      }
      else{
        this.element.parameters.options.push({label:"label"+this.default,value:"value"+this.default,isSelected: false})
      }
    },
    toTop(row, index) {
      if (index == 0) {
        return
      }
      this.element.parameters.options.splice(index, 1)
      this.element.parameters.options.splice(0, 0, row)
    },
    moveUp(row, index) {
      if (index == 0) {
        return
      }
      this.element.parameters.options.splice(index, 1)
      this.element.parameters.options.splice(index - 1, 0, row)
    },
    moveDown(row, index) {
      if (index == this.element.parameters.options.length - 1) {
        return
      }
      this.element.parameters.options.splice(index, 1)
      this.element.parameters.options.splice(index + 1, 0, row)
    },
    toBottom(row, index) {
      if (index == this.element.parameters.options.length - 1) {
        return
      }
      this.element.parameters.options.splice(index, 1)
      this.element.parameters.options.splice(this.element.parameters.options.length, 0, row)
    },
    onPropertyChange(val, property){
      // if(property!= null){
        
      // }
      if(this.element.id == null){
        this.element.label = property.label
      }
      //将这个property对应的什么类型存到parameters中
      this.element.parameters.dataType = property.dataType
      // this.element.parameters.enum = ""
      // this.element.parameters.options = []
      // this.element.parameters.defaultValue = ""

    }
  },
};
</script>

<style lang="scss" scoped>
// .selectSetting-container {
//   .el-table {
//     background-color: #2c303b;
//     border: none;
//     border-collapse: collapse;
//   }
//   .a-wrapper {
//     line-height: 36px;
//   }
//   .pagination {
//     margin-left: 24px;
//     margin-right: 24px;
//     display: flex;
//     justify-content: flex-end;
//   }

//   .dialog-wrapper {
//     height: 100%;
//     display: flex;
//     flex-direction: column;
//   }

//   .table_first {
//     color: #1890ff;
//   }
// }
</style>