# hite-select控件

## 功能和职责
* 用于el-select下拉框的替代
* 当需要常数字典时，使用enum属性；不需要常数字典时，使用option属性，两者不可同时存在
* 例如：后端传来的标记数据为"0"或"1"，将其转变为"系统"或"自定义"

## props

* placeholder
* size
* multiple
* disabled
* clearable
* allow-create 是否允许用户创建新条目，需配合 filterable 使用
* filterable 是否可搜索
* v-model
* options: 当不使用常数字典时，向option属性里存放数组,数组包含所有可能的下拉框。例如          * boolean_options: ["true", "false"]
* ignore:数组，里面放想屏蔽的enumoption的value
* first:boolean型，与ignore属性不能同时存在

* enum: 当使用常数字典时，enum属性里存放常数字典的name属性的值
* diabledEnumValues：不可选择的枚举值，是数组，当enum时有效

## events
* change


## demo
<hite-select v-model="scope.row.value" :options="boolean_options" ></hite-select>
<hite-select v-model="scope.row.value" :enum="'system_flag'" ></hite-select>