<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition" style="margin-left: 8px; margin-right: 8px;">
    <hite-form-item :label="label" prop="currentValue" iStyle="padding-right: 0px">
      <hite-static-table v-if="tableConfig != null" ref="table" :config="tableConfig" :value="shell.currentValue" :readonly="localReadonly">
        <template #headers v-if="!localReadonly">
          <a @click="onSelectClick" style="margin-left: 12px; color: #39adff" v-if="selectable">
            <span style="margin-left: 4px">选择</span></a>
          <a @click="onAddClick" style="margin-left: 12px; color: #39adff" v-if="creatable">
            <span style="margin-left: 4px">新增</span></a>
        </template>
      </hite-static-table>
    </hite-form-item>
    <hite-dialog :visible.sync="add.show" v-if="add.show" :title="element.label" width="65%" top="9vh" @close="closeAdd">
      <div class="dialog-wrapper dialog-form">
        <form-body v-if="add.show"  v-model="add.data" ref="add_form" :form="formInstance" :mode="{ type: 'add' }" style="height: 600px"></form-body>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeAdd">取消</hite-button>
        <hite-button @click="confirmAdd">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog :visible.sync="select.show" :title="element.label" width="65%" top="9vh" @close="closeSelect">
      <div class="dialog-wrapper dialog-form">
        <object-pick ref="pick" :meta="element.parameters.meta" :template="'COMPONENT'" :form-name="element.parameters.form" :title="element.label" :limit="element.parameters.limit" :used="[]"
          @selectionChange="onSelectionChange">
        </object-pick>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSelect">取消</hite-button>
        <hite-button :disabled="select.selection.length == 0"  @click="confirmSelect">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog :visible.sync="edit.show" :title="element.label" width="65%" top="9vh" @close="closeEdit">
      <div class="dialog-wrapper dialog-form">
        <form-body v-if="edit.show" v-model="edit.data" ref="edit_form" :form="formInstance" :mode="{ type: 'edit' }" style="height: 600px"></form-body>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEdit">关闭</hite-button>
        <hite-button @click="confirmEdit">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog :visible.sync="view.show" :title="element.label" width="65%" top="9vh" @close="closeView">
      <div class="dialog-wrapper dialog-form">
        <form-body v-if="view.show" v-model="view.data" ref="edit_form" :form="formInstance" :mode="{ type: 'view' }" style="height: 600px" :readonly="true"></form-body>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeView">关闭</hite-button>
      </div>
    </hite-dialog>
  </hite-form>
</template>

<script src="./view.js">
</script>