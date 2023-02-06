# 通用表格控件

## 功能和职责
* 列头显示
* 数据显示（根据不同的列类型动态显示）
* 列排序（前端排序, 排序算法，远程排序)
* 勾选功能（单选，多选，无）
* 操作列

## props
* value: 列表数据 类型 array, v-model绑定
* config 配置信息，格式如下
* readonly 只读

## events
* sortChange
* current
* rowClick
* rowDBClick
* selectionChange
* action

## methods
* getSelection 读取当前选中信息

## demo
