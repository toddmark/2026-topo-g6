<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button type="primary" @click="openAdd">新增</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="新增" :visible.sync="add.visible" width="1200px" height="80%" :close-on-press-escape="false"
      :close-on-click-modal="false" destroy-on-close :show-close="false">
      <div class="dialog-content">
        <hite-form label-width="120px">
          <hite-row :span="24">
            <hite-col :span="12">
              <hite-form-item label="标识">
                <hite-input v-model="add.data.name"></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="名称">
                <hite-input v-model="add.data.label"></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="资源类型">
                <resource-meta v-model="add.data.metaClass"></resource-meta>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeAdd">取消</hite-button>
        <hite-button type="primary" @click="confirmAdd">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./indicator.js">
</script>