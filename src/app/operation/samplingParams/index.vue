<template>
  <div class="container">
    <left-right-template :leftWidth="160">
      <div slot="leftside" class="leftsideBody">
        <div class="left-flexible-wrapper">
          <div class="tree-wrapper">
            <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
              :expand-on-click-node="false" node-key="name" default-expand-all
              @node-click="nodeClick" ref="tree">
            </hite-tree>
          </div>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody">
        <section class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage" v-if="showTable">
            <template #headers>
              <hite-button @click="openAdd()">新增</hite-button>
              <hite-button @click="batchDel">删除</hite-button>
            </template>
          </hite-main-table>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="采集器参数" :visible.sync="add.visible" width="1000px" @close="closeAdd">
      <hite-form v-if="add.visible" :model="add.data" :rules="rules" label-position="right" label-width="120px" ref="add"
        class="dialog-form">
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="参数" prop="name">
              <hite-input v-model="add.data.name" placeholder="请输入" :readonly="add.data.id != null"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="参数名称" prop="label">
              <hite-input v-model="add.data.label" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="缺省值" prop="config">
              <hite-input v-model="add.data.config" type="textarea" placeholder="请输入" :autosize="{ minRows: 10, maxRows: 15}" resize="vertical" maxlength=""></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24">
            <hite-form-item label="说明" prop="desc">
              <hite-input v-model="add.data.desc" type="textarea" placeholder="请输入" :autosize="{ minRows: 3, maxRows: 5}" resize="vertical"></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeAdd">取消</hite-button>
        <hite-button @click="confirmAdd">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .tree-wrapper {
    flex: 1;
    overflow: auto;

    .filter-tree {
      background-color: transparent;
    }
  }
</style>
