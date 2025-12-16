<template>
  <div class="container devicePanel-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button key="add" @click="goAdd">新增</hite-button>
            <hite-button key="delete" @click="batchDel">删除</hite-button>
            <hite-upload-button
              ref="uploadButton"
              :buttonProps="{ loading }"
              :uploadProps="{ accept: '.zip' }"
              @change="upload"
            />
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="复制" :visible.sync="dialogCopyVisible" width="30%" @close="confirmCancel">
      <hite-form :model="tempForm" :rules="tempCopyRules" label-position="right" label-width="80px" ref="tempForm"
        class="dialog-form">
        <hite-form-item label="背板标识" prop="name">
          <hite-input v-model="tempForm.name" placeholder="请输入"  maxlength="20"></hite-input>
        </hite-form-item>
        <hite-form-item label="背板名称" prop="label">
          <hite-input v-model="tempForm.label" placeholder="请输入" maxlength="50"></hite-input>
        </hite-form-item>
        <hite-row v-if="resourceIdArr == null || resourceIdArr.length == 0">
          <hite-form-item label="资源类型" prop="resourceClass">
            <hite-select v-model="tempForm.resourceClass" :options="resourceClassOptions" placeholder="请选择" @change="manufacturerChange"></hite-select>
          </hite-form-item>
          <hite-form-item label="型号" prop="model">
            <resource-model v-model="tempForm.model" :multiple="true" :manufacturer="tempForm.resourceClass"></resource-model>
          </hite-form-item>
        </hite-row>
        <hite-row v-if="tempForm.resourceClass == null || tempForm.resourceClass == ''">
          <hite-form-item label="资源名称" prop="resourceIds">
            <resource-picker v-model="resourceIdArr" :meta="resourceClass" :multiple="true" @change="resourceIdArrChange"></resource-picker>
          </hite-form-item>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="confirmCancel">取消</hite-button>
        <hite-button @click="confirmCopy">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss">
</style>
