<template>
    <div class="container org-container">
      <left-right-template :leftWidth="260" height="100%">
        <div class="leftsideBody" slot="leftside">
          <div class="search-wrapper">
            <hite-input
              placeholder="关键词搜索"
              v-model="filterText"
              style="flex: 1; height: 32px;"
            >
              <i slot="suffix" class="el-input__icon el-icon-search"></i>
            </hite-input>
            <div class="btn-wrapper" title="保存" v-if="edite && visible" @click="saveOrgTree">
              <i class="iconfont" style="width: 16px; height: 16px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe67f;</i>
            </div>
            <div class="btn-wrapper" title="刷新" v-if="edite && visible" @click="refreshOrgTree">
              <i class="iconfont" style="width: 16px; height: 16px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe680;</i>
            </div>
            <div class="btn-wrapper" title="编辑" v-else-if="visible" @click="canEditor">
              <i class="iconfont" style="width: 16px; height: 16px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe68a;</i>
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
            <hite-form :model="form" :rules="edite? rules: null" label-position="right" label-width="120px" ref="form" class="content-form">
              <hite-collapse>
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
                            <div class="append-icon" slot="append" v-if="edite" @click="openPersonDialog">
                              <svg-icon                             
                                icon-class="select"
                                style="width: 16px; height: 16px"
                                class-name="icon-search"
                              />
                            </div>
                          </hite-input>
                          <input v-model="form.userId" type="hidden" />
                        </hite-form-item>
                      </el-col>
                    </el-row>
                    <el-row v-if="form.parentId != null">
                      <el-col :span="12">
                        <hite-form-item label="组织分类" prop="category">
                          <hite-select v-model="form.category" enum="sso_org_type" :disabled="!edite" :placeholder="edite? '请选择':''"></hite-select>
                        </hite-form-item>
                      </el-col>
                    </el-row>
                    <el-row>
                      <el-col :span="24">
                        <hite-form-item label="描述">
                          <hite-input
                            type="textarea"
                            :rows="2"
                            :placeholder="edite? '请输入':''"
                            v-model="form.description"
                            :readonly="!edite">
                          </hite-input>
                        </hite-form-item>
                      </el-col>
                    </el-row>
                  </main> 
                </hite-collapse-item>
              </hite-collapse>
            </hite-form>
          </section>
        </div>
      </left-right-template>
      <hite-dialog title="负责人" :visible.sync="dialogPersonVisible" width="1275px" height="80%">
        <div class="dialog-wrapper">
          <div class="dialog-table">
            <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getPersonList">
              <template v-slot:row="data">
                <hite-org-nav
                  v-if="data.column.name =='departmentId'"
                  :orgId="data.row.departmentId"  
                  >
                </hite-org-nav>
              </template>
            </hite-main-table>
          </div>
        </div>
        <div slot="footer" class="dialog-footer">
          <hite-button @click="dialogPersonVisible = false">取消</hite-button>
          <hite-button type="primary" @click="confirmAccount">确定</hite-button>
        </div>
      </hite-dialog>
      <hite-beeper type="websocket" topics="department_change" @beep="getData"></hite-beeper>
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
          border: 1px solid var(--basic-border-color);
          background: rgba(199,208,229,0.1);
          border-radius: 4px 4px 4px 4px;
          margin-left: 8px;
          cursor: pointer;
        }
      }
      .left-flexible-wrapper {
        .filter-tree {
          background-color: transparent;
        }
      }
      
      .text {
        font-size: 14px;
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
        .node-btns {
          display: flex;
          align-items: center;
          visibility: hidden;
        }
        &:hover {
          .node-btns {
            visibility: visible;
          }
        }
      }
    }
  
    .dialog-wrapper {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
  </style>