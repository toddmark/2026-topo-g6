# hite-filter-panel控件

## 功能和职责
* 行筛选设置面板，负责设置行筛选条件

## props
* value 数据，v-model双向绑定 类型对象 格式 {filters:[]}
* columns 可筛选列，格式参照 hite-select 的options
* level-limit 层级，默认值1,当>1时，可配置复杂的嵌套条件
* readonly 只读，默认值false
* headerTitles 非必填，字符串数组。数组不为空，则显示表头
* columnType 列的类型，下拉框，输入框，指标级联选择器。select下拉框，input输入框，indicator指标级联选择器。默认select


## events
* change 数据变化

## methods
* 

## demo
<hite-filter-panel v-model="{filters:[]}" :columns="[{value:'c1', label:'c1'},{value:'c2', label:'c2'}]" :level-limit="3""></hite-filter-panel>