<template>
  <el-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition" style="margin-right: 10px;">
    <el-form-item :label="label" prop="currentValue">
      <hite-static-table v-if="tableConfig != null" ref="table" :config="tableConfig" :value="shell.currentValue" :readonly="localReadonly">
        <template #headers v-if="!localReadonly">
          <a @click="onSelectClick" style="margin-left: 12px; color: #39adff">
            <svg-icon v-if="element.parameters.action.select"
            icon-class="select-blue" style="width: 16px; height: 16px" class-name="select-blue"/>
            <span style="margin-left: 4px">选择</span></a>
          <a @click="onAddClick" style="margin-left: 12px; color: #39adff">
            <svg-icon v-if="element.parameters.action.create"
            icon-class="add" style="width: 16px; height: 16px" class-name="select-blue"/>
            <span style="margin-left: 4px">新增</span></a>
        </template>
      </hite-static-table>
    </el-form-item>
    <el-dialog :visible.sync="add.show" v-if="add.show" title="新增" width="65%" top="9vh"
      :close-on-click-modal="false" :close-on-press-escape="false" :show-close="false"  >
      <form-body v-model="add.data" ref="add_form" :form="formInstance" :mode="{ type: 'add' }" style="height: 600px"></form-body>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeAdd">取消</el-button>
        <el-button type="primary" @click="confirmAdd">确定</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="select.show" v-if="select.show" :title="'选择'+element.label" width="65%" top="9vh"
      :close-on-click-modal="false" :close-on-press-escape="false" :show-close="false">
      <object-pick ref="pick" :meta="element.parameters.meta" :template="'COMPONENT'" :form-name="element.parameters.form" :title="'选择'+element.label" :limit="element.parameters.limit" :used="[]"
        @selectionChange="onSelectionChange">
      </object-pick>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeSelect">取消</el-button>
        <el-button type="primary" :disabled="select.selection.length == 0"  @click="confirmSelect">确定</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="edit.show" title="编辑" width="65%" top="9vh"
      :close-on-click-modal="false" :close-on-press-escape="false" :show-close="false">
      <form-body v-model="edit.data" ref="edit_form" :form="formInstance" :mode="{ type: 'edit' }" style="height: 600px"></form-body>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeEdit">关闭</el-button>
        <el-button type="primary" @click="confirmEdit">确定</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="view.show" title="编辑" width="65%" top="9vh"
      :close-on-click-modal="false" :close-on-press-escape="false" :show-close="false">
      <form-body v-model="view.data" ref="edit_form" :form="formInstance" :mode="{ type: 'view' }" style="height: 600px" :readonly="true"></form-body>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeView">关闭</el-button>
      </span>
    </el-dialog>
  </el-form>
</template>

<script src="./view.js">
</script>