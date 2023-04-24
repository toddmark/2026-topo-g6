# hite-org-input控件

## 功能和职责
* 组织级联显示输入框，只读。选择某个组织，显示从根节点到该组织链条的的所有组织名称，以“/”隔开
* 多数用在左边是只读输入框，右边是个选择按钮，点击按钮，弹出组织列表，选择组织，确认后，自动回显组织链条

## props
* v-model: 组织ID
* suffixIcon: 输入框尾部图标
* prefixIcon: 输入框头部图标
* label: 输入框关联的label文字

## events


## demo
<hite-org-input v-model="form.departmentId">
  <div class="append-icon" slot="append" @click="openDepartmentDialog">
    <svg-icon
        icon-class="select"
        style="width: 16px; height: 16px"
        class-name="icon-search"
      />
  </div>
</hite-org-input>