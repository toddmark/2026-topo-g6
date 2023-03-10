# cas-cader控件

## 功能和职责
* 用于资源树的级联选择器
* 级联选择器根据root显示部分资源树，v-model双向绑定资源树节点

## props

* v-model 
* root  :从当前节点开始遍历资源树


## events
* change
* fields :获取选中节点对应的fields属性

## demo
<cas-cader v-model="form.resourceClass" :root="root" @fields="receive"></cas-cader>