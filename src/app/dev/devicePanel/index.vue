<template>
  <div class="container devicePanel-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button type="primary" @click="goAdd">新增</hite-button>
            <hite-button type="primary" @click="batchDel">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="复制" :visible.sync="dialogCopyVisible" width="30%" :show-close="false" :close-on-click-modal="false"
      @close="dialogAddVisible = false" :close-on-press-escape="false" destroy-on-close>
      <hite-form :model="tempForm" :rules="tempCopyRules" label-position="right" label-width="120px" ref="tempForm"
        class="dialog-form">
        <hite-form-item label="面板标识" prop="name">
          <hite-input v-model="tempForm.name" placeholder="请输入"  maxlength="20"></hite-input>
        </hite-form-item>
        <hite-form-item label="面板名称" prop="label">
          <hite-input v-model="tempForm.label" placeholder="请输入" maxlength="50"></hite-input>
        </hite-form-item>
        <hite-form-item label="厂商" prop="manufacturer">
          <hite-select v-model="tempForm.manufacturer" enum="network_manufacturer" placeholder="请选择" @change="manufacturerChange"></hite-select>
        </hite-form-item>
        <hite-form-item label="型号" prop="model">
          <resource-model v-model="tempForm.model" :multiple="true" :manufacturer="tempForm.manufacturer"></resource-model>
        </hite-form-item>

        <hite-form-item label="资源" prop="resourceIds">
          <resource-select v-model="resourceIdArr" :meta="resourceClass" :multiple="true" @change="resourceIdArrChange"></resource-select>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="confirmCancel">取消</hite-button>
        <hite-button type="primary" @click="confirmCopy">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>
  
<script src="./index.js"></script>
  
<style lang="scss">
</style>