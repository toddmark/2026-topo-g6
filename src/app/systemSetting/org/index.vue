<template>
  <div class="container org-container">
    <left-right-template :leftWidth="284" height="100%" containerBackGroundColor="#14161A">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键词搜索"
            v-model="filterText"
            style="flex: 1; height: 32px;"
          >
            <i slot="suffix" class="el-input__icon el-icon-search"></i>
          </hite-input>
          <div class="btn-wrapper">
            <svg-icon icon-class="save" style="width: 16px; height: 16px;" class-name="save" @click="saveOrgTree" />
          </div>
          <div class="btn-wrapper">
            <svg-icon icon-class="refresh" style="width: 16px; height: 16px" class-name="refresh" @click="refreshOrgTree" />
          </div>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree
            class="filter-tree"
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            :draggable="true"
            node-key="id"
            default-expand-all
            :filter-node-method="filterNode"
            @node-click="getOrgInfo"
            :render-content="renderContent"
            ref="tree">
          </hite-tree>
        </div>

      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="btns-wrapper">
          <hite-button type="primary" v-if="isReadonly" @click="canEditor">编辑</hite-button>
        </div>
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
            <hite-collapse v-model="activeNames">
              <hite-collapse-item :title="toAdd? '新建组织': '基本信息'" name="1">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="组织名称"  prop="name">
                        <hite-input v-model="form.name" placeholder="请输入" :readonly="isReadonly"></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="负责人">
                        <hite-input v-model="form.userName" readonly="readonly">
                          <svg-icon
                            v-if="!isReadonly"
                            icon-class="select"
                            slot="append"
                            style="width: 16px; height: 16px"
                            class-name="icon-search"
                            @click="openPersonDialog"
                          />
                        </hite-input>
                        <input v-model="form.userId" type="hidden" />
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <hite-form-item label="组织分类"  prop="orgType">
                    <hite-select v-model="form.category" enum="system_org_type" :disabled="isReadonly"></hite-select>
                  </hite-form-item>
                  <hite-form-item label="描述">
                    <hite-input
                      type="textarea"
                      :rows="2"
                      placeholder="请输入内容"
                      v-model="form.description"
                      :readonly="isReadonly">
                    </hite-input>
                  </hite-form-item>
                </main> 
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="用户" :visible.sync="dialogPersonVisible" width="1275px" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="account-table">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getPersonList">
          </hite-main-table>
        </div>
        <div class="handle-box">
          <hite-button class="button-before" @click="confirmAccount">
            <span class="fonts-add"> 提交 </span>
          </hite-button>
        </div>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .org-container {
    .search-wrapper {
      display: flex;
      align-items: center;
      .el-icon {
        font-size: 16px;
        padding: 5px;
        margin-left: 5px;
      }
      .btn-wrapper {
        width: 32px;
        height: 32px;
        text-align: center;
        line-height: 32px;
        background: rgba(199,208,229,0.1);
        border-radius: 4px 4px 4px 4px;
        margin-left: 8px;
      }
    }
    .left-flexible-wrapper {
      .filter-tree {
        background-color: transparent;
      }
    }
    
    .btns-wrapper {
      margin-bottom: 12px;
    }
    .text {
      font-size: 14px;
    }
    #menu {
      position: fixed;
      z-index: 999;
    }
    .item {
      margin-bottom: 18px;
    }
    .box-card {
      width: 100px;
    }
    .custom-tree-node {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
    }
    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
    }
  }

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .account-table {
      margin-left: 24px;
      margin-right: 24px;
      flex: 1;
      overflow: auto;
  }
  
  .table_first {
      color: #1890FF;
  }
  
  //按钮部分
  .button-before {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #147BF4;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
      border: 1px solid #1890FF;
  }
  
  
  .button-before:focus {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .button-before:hover {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .fonts-add {
      width: 24px;
      height: 18px;
      font-size: 12px;
      font-family: PingFang SC-Regular, PingFang SC;
      font-weight: 400;
      color: #FFFFFF;
      line-height: 18px;
  }
</style>