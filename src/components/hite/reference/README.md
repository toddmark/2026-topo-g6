# hite-reference

## 功能和职责
* 可逐项删除的输入框组件。支持多选和单选
* 一般用于弹框选择后，需要按需删除选择项的场景
* 多数用在左边是只读输入框，右边是个选择按钮，点击按钮，弹出列表，单选或者多选后，回显已选项

## props
* items: 已选择的选项。多选时，类型为数组，数组成员类型可以是对象，数字，字符串；单选时，类型为对象，数字，字符串
* paramKey: 选项的key，默认是"id"
* paramLabel: 选项的label，默认是"name"
* multiple: 是否多选，默认false
支持图标slot，只需在<hite-reference>和</hite-reference>中间写入svg-icon
## events
closeItem: 选择关闭事件，参数是选项

## function
resetInputWidth: 右侧追加的slot内容大小改变时调用。slot内容改变，该组件不进行监听，当内容改变（比如由一个按钮变成两个按钮）时需要手动调用，重置宽度

## demo
<hite-reference :items="accountItems" paramKey="accountId" paramLabel="accountName" @closeItem="closeAccount">
  <div class="append-icon" @click="dialogProgramVisible=true">
    <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
  </div> 
</hite-reference>