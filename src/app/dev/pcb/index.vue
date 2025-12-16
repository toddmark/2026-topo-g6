<template>
  <div class="container pcb-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <resource-tree :nodeClick="moNodeClick" root="switch" ref="resourceTree" @getFirstLeaf="getFirstLeaf" />
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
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
      </div>
    </left-right-template>
    <hite-dialog title="复制" :visible.sync="dialogCopyVisible" width="30%" @close="confirmCancel">
      <hite-form :model="tempForm" :rules="tempCopyRules" label-position="right" label-width="80px" ref="tempForm"
        class="dialog-form">
        <hite-row>
          <hite-form-item label="资源类型" prop="resourceClass">
            <meta-resource
              v-model="tempForm.resourceClass"
              :root="root"
            ></meta-resource>
          </hite-form-item>
          <hite-form-item label="型号" prop="model">
            <hite-input v-model="tempForm.model" maxlength="20"></hite-input>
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
