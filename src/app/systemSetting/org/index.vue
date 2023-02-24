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
          <div class="btn-wrapper" v-if="edite">
            <svg-icon icon-class="revoke" style="width: 16px; height: 16px" class-name="revoke" @click="refreshOrgTree" />
          </div>
          <div class="btn-wrapper" v-else>
            <svg-icon icon-class="white-edit" style="width: 16px; height: 16px" class-name="white-edit" @click="canEditor" />
          </div>
          <!-- <div class="btn-wrapper">
          </div> -->
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree
            class="filter-tree"
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            :draggable="edite"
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
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
            <hite-collapse v-model="activeNames">
              <hite-collapse-item :title="toAdd? '新建组织': '基本信息'" name="1">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="组织名称"  prop="name">
                        <hite-input v-model="form.name" :placeholder="edite? '请输入':''" :readonly="!edite"></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="负责人">
                        <hite-input v-model="form.userName" readonly="readonly" :placeholder="edite? '请选择':''">
                          <svg-icon
                            v-if="edite"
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
                    <hite-select v-model="form.category" enum="system_org_type" :disabled="!edite" :placeholder="edite? '请选择':''"></hite-select>
                  </hite-form-item>
                  <hite-form-item label="描述">
                    <hite-input
                      type="textarea"
                      :rows="2"
                      :placeholder="edite? '请输入':''"
                      v-model="form.description"
                      :readonly="!edite">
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
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPersonVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmAccount">确定</hite-button>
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
      margin-bottom: 11px;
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
      flex: 1;
      overflow: auto;
  }
  
  .table_first {
      color: #1890FF;
  }
  
</style>