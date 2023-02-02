# hite-enum控件

## 功能和职责
* 常用于表格页面，只显示数据，无任何操作
* 根据常数字典，将后端传来的数据(对应常数字典下options.value)转化为常数字典下options.label
* 例如：后端传来的标记数据为"0"或"1"，将其转变为"系统"或"自定义"

## props
* value: 存放常数字典的options.value属性的值
* enum: 当使用常数字典时，存放常数字典的name属性的值
* options: 当不使用常数字典时，向option属性里存放数组对象

## events


## demo
<template slot-scope="scope">
    <hite-enum :value="scope.row.flag" :enum="'system_flag'"></hite-enum>
</template>