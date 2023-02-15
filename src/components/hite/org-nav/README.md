# hite-org-nav控件

## 功能和职责
* 常用于表格页面，只显示数据，无任何操作。
* 只需要传入组织ID，就能显示从根节点到该组织链条的的所有组织名称，以“/”隔开


## props
* orgId: 组织ID

## events


## demo
<template slot-scope="scope">
  <hite-org-nav :orgId="scope.row[column.name]"></hite-org-nav>
</template>          