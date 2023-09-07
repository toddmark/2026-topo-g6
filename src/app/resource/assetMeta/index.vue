<template>
  <div class="container assetMeta-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键词搜索" v-model="filterText" style="flex: 1; height: 32px">
            <i slot="suffix" class="el-input__icon el-icon-search"></i>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="name" default-expand-all :filter-node-method="filterNode"
            @node-click="metaChange" :render-content="renderContent" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="btns-wrapper">
          <hite-button type="primary" permission="monitor:motype:add" @click="saveMoType">保存</hite-button>
        </div>
        <section class="right-flexible-wrapper">
          <div class="tab-content">
            <div class="form-wrapper">
              <hite-form :model="asset" :rules="rules" label-position="right" label-width="120px" ref="asset"
                class="mo-form">
                <div class="tab-content-wrapper">
                  <el-tabs v-model="tabName" tab-position="left" class="left-tab">
                    <el-tab-pane label="概况" name="overview" class="left-tab-pane">
                      <div class="right-tab-content">
                        <hite-collapse v-model="activeNames">
                          <hite-collapse-item :title="'基本信息'" name="1">
                            <main class="content">
                              <hite-row>
                                <hite-col :span="12">
                                  <hite-form-item label="类型标识" prop="name">
                                    <hite-input v-model="asset.name" ref="form1" :disabled="true"
                                      placeholder="请输入"></hite-input>
                                  </hite-form-item>
                                  <hite-form-item label="类型名称" prop="label">
                                    <hite-input v-model="asset.label" placeholder="请输入"></hite-input>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col :span="12" class="avater-col">
                                  <hite-row>
                                    <hite-form-item label="类型图标">
                                      <div class="avater">
                                        <img-sele-upload @finish="upfinish" category="motype.icon" ref="imgupload">
                                          <div class="avater-img" v-if="asset.icon">
                                            <img :src="'ops/api/v1/icon/download/' + asset.icon"
                                              style="height: 100%; width: 100%; border-radius: 8px;" />
                                            <div class="img-cover" @click.stop="deleteImg">
                                              <svg-icon class="icon-item white-close" icon-class="white-close"
                                                title="关闭" />
                                            </div>
                                          </div>
                                          <div class="avater-noImg" v-else>
                                            <svg-icon icon-class="close-white"
                                              style="transform: rotate(45deg); width: 16px; height: 16px;"></svg-icon>
                                          </div>
                                        </img-sele-upload>
                                        <div class="avater-word" v-if="!asset.icon">
                                          <span>(请上传图片,尺寸24*24像素)</span>
                                        </div>
                                      </div>
                                    </hite-form-item>
                                  </hite-row>
                                </hite-col>
                              </hite-row>
                              <hite-row>                    
                                <hite-col :span="12">
                                  <hite-form-item label="父类型" prop="parent">
                                    <hite-input :value="asset.parent ? assetList[asset.parent].label : ''"
                                      :readonly="true"></hite-input>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col :span="12">
                                  <hite-form-item label="配置表单" prop="form">
                                    <form-select v-model="asset.settings.form.config" :category="'asset'"
                                      :meta="asset.name"></form-select>
                                  </hite-form-item>
                                </hite-col>
                              </hite-row>
                              <hite-row>
                                <hite-form-item label="描述" prop="description">
                                  <hite-input v-model="asset.description" placeholder="请输入" type="textarea" maxlength="255"
                                    :rows="3"></hite-input>
                                </hite-form-item>
                              </hite-row>
                            </main>
                          </hite-collapse-item>
                        </hite-collapse>
                      </div>
                    </el-tab-pane>
                    <el-tab-pane label="属性" name="properties" class="left-tab-pane">
                      <div class="right-tab-content">
                        <hite-collapse v-model="activeNames">
                          <hite-collapse-item :title="asset.label" name="2">
                            <main class="content">
                              <hite-form-item label="属性">
                                <div>
                                  <div class="a-wrapper">
                                    <a @click="createProp" style="margin-left: 12px; color: #39adff">
                                      <svg-icon icon-class="add" style="width: 16px; height: 16px"
                                        class-name="add" /><span style="margin-left: 4px">新增</span></a>
                                  </div>

                                  <hite-static-table ref="table" :value="ownPropertiesValues" :config="tableConfig">
                                    <template v-slot:row="scope">
                                      <hite-checkbox v-if="scope.column.name == 'notNull'" v-model="scope.row.notNull"
                                        disabled></hite-checkbox>
                                      <hite-link v-if="scope.column.name == 'label'" type="primary"
                                        @click="openPropDialog(scope.row)">{{ scope.row.label }}</hite-link>
                                    </template>
                                  </hite-static-table>
                                </div>
                              </hite-form-item>
                            </main>
                          </hite-collapse-item>
                          <hite-collapse-item title="系统属性" name="3">
                            <main class="content">
                              <hite-form-item label="属性">
                                <div style="border: 1px solid #20242f">
                                  <hite-static-table ref="table" :value="systemPropertiesValues"
                                    :config="tableConfigBase">
                                    <template v-slot:row="scope">
                                      <hite-checkbox v-if="scope.column.name == 'notNull'" v-model="scope.row.notNull"
                                        disabled></hite-checkbox>
                                      <hite-link v-if="scope.column.name == 'label'" type="primary"
                                        @click="openPropDialog(scope.row)">{{ scope.row.label }}</hite-link>
                                    </template>
                                  </hite-static-table>
                                </div>
                              </hite-form-item>
                            </main>
                          </hite-collapse-item>
                          <hite-collapse-item :title="source ? assetList[source].label : ''" :name="(index + 5) + ''"
                            v-for="(source, index) in Object.keys(propertiesValues)" :key="source">
                            <main class="content">
                              <hite-form-item label="属性">
                                <div style="border: 1px solid #20242f">
                                  <hite-static-table ref="table" :value="propertiesValues[source]"
                                    :config="tableConfigBase">
                                    <template v-slot:row="scope">
                                      <hite-checkbox v-if="scope.column.name == 'notNull'" v-model="scope.row.notNull"
                                        disabled></hite-checkbox>
                                      <hite-link v-if="scope.column.name == 'label'" type="primary"
                                        @click="openPropDialog(scope.row)">{{ scope.row.label }}</hite-link>
                                    </template>
                                  </hite-static-table>
                                </div>
                              </hite-form-item>
                            </main>
                          </hite-collapse-item>

                        </hite-collapse>
                      </div>
                    </el-tab-pane>
                    <el-tab-pane label="资源同步" name="synchronization" class="left-tab-pane">
                      <div class="right-tab-content">
                        <hite-collapse v-model="activeNames">
                          <hite-collapse-item :title="'同步规则'" name="4">
                            <main class="content">
                              <hite-button type="primary" @click="createRule">新增</hite-button>
                              <hite-form :model="syncForm" :rules="syncRules" label-position="right" label-width="120px" ref="syncForm">
                                <div class="resource-list">
                                  <div class="resource-item" v-for="(item, index) in syncForm.syncList" :key="item.id">
                                    <div class="item-del">
                                      <svg-icon icon-class="account-del" style="width: 16px; height: 16px;" class-name="account-del" />
                                    </div>
                                    <hite-row>
                                      <hite-col :span="12">
                                        <hite-form-item label="规则名称" :prop="'syncList.' + index + '.label'">
                                          <hite-input v-model="item.label" placeholder="请输入"></hite-input>
                                        </hite-form-item>
                                      </hite-col>
                                      <hite-col :span="12">
                                        <hite-form-item label="自动同步" :prop="'syncList.' + index + '.type'">
                                          <hite-switch
                                            v-model="item.type"
                                            active-color="#13ce66"
                                            inactive-color="#ff4949"
                                            active-value="1"
                                            inactive-value="2">
                                          </hite-switch>
                                        </hite-form-item>
                                      </hite-col>
                                    </hite-row>
                                    <hite-row>
                                      <hite-col :span="12">
                                        <hite-form-item label="资源类型" :prop="'syncList.' + index + '.resourceClass'">
                                          <resource-meta v-model="item.resourceClass" :root="root" placeholder="请选择"></resource-meta>
                                        </hite-form-item>
                                      </hite-col>
                                    </hite-row>
                                    <hite-form-item label="资源条件" :prop="'syncList.' + index + '.conditions'">
                                      <hite-filter-panel v-model="item.conditions" :mode="'tree'" :columns="properties" :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']" v-if="item.resourceClass !=null && item.resourceClass != ''"></hite-filter-panel>
                                    </hite-form-item>
                                  </div>
                                  <!-- <div class="resource-item">
                                    <div class="item-del">
                                      <svg-icon icon-class="account-del" style="width: 16px; height: 16px;" class-name="account-del" />
                                    </div>
        
                                    <hite-row>
                                      <hite-col :span="12">
                                        <hite-form-item label="规则名称" prop="rule.name">
                                          <hite-input v-model="asset.label" placeholder="请输入"></hite-input>
                                        </hite-form-item>
                                      </hite-col>
                                      <hite-col :span="12">
                                        <hite-form-item label="自动同步" prop="rule.metaClass">
                                          <hite-switch
                                            v-model="asset.auto"
                                            active-color="#13ce66"
                                            inactive-color="#ff4949"
                                            active-value="1"
                                            inactive-value="2">
                                          </hite-switch>
                                        </hite-form-item>
                                      </hite-col>
                                    </hite-row>
                                    <hite-row>
                                      <hite-col :span="12">
                                        <hite-form-item label="资源类型" prop="rule.metaClass">
                                          <meta-resource v-model="asset.metaClass"></meta-resource>
                                        </hite-form-item>
                                      </hite-col>
                                    </hite-row>
                                    <hite-form-item label="资源条件" prop="conditions">
                                      <hite-filter-panel v-model="asset.conditions" :mode="'tree'" :columns="properties" :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']" v-if="asset.metaClass !=null && asset.metaClass != ''"></hite-filter-panel>
                                    </hite-form-item>
                                  </div> -->
                                </div>
                              </hite-form>
                            </main>
                          </hite-collapse-item>
                        </hite-collapse>
                      </div>
                    </el-tab-pane>
                  </el-tabs>
                </div>
              </hite-form>
            </div>
          </div>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="提示" :visible.sync="dialogAddVisible" width="30%" :show-close="false" :close-on-click-modal="false"
      @close="dialogAddVisible = false" :close-on-press-escape="false" destroy-on-close>
      <hite-form :model="tempForm" :rules="tempAddRules" label-position="right" label-width="120px" ref="form1"
        class="dialog-form">
        <hite-form-item label="类型标识" prop="name">
          <hite-input v-model="tempForm.name" placeholder="请输入"></hite-input>
        </hite-form-item>
        <hite-form-item label="类型名称" prop="label">
          <hite-input v-model="tempForm.label" placeholder="请输入"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogDel()">取消</hite-button>
        <hite-button type="primary" @click="dialogAdd">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog :title="isPropEdit ? '编辑属性' : '新增属性'" :visible.sync="addPropertiesVisible" width="1000"
      :close-on-click-modal="false" @close="dialogPropertiesDel" :close-on-press-escape="false" destroy-on-close>
      <hite-form :model="propForm" :rules="propRules" label-position="right" label-width="120px" ref="form2"
        class="dialog-form">
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="属性标识" prop="name">
              <hite-input v-model="propForm.name" placeholder="请输入" :readonly="isPropEdit"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="标记">
              <hite-select v-model="propForm.flag" enum="system_flag" disabled></hite-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="属性名称" prop="label">
              <hite-input v-model="propForm.label" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="非空">
              <hite-checkbox v-model="propForm.notNull"></hite-checkbox>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="数据类型" prop="dataType">
              <hite-select v-model="propForm.dataType" enum="meta_property_type" @change="dataTypeChange"></hite-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="字符长度" prop="length" v-if="propForm.dataType == 'STRING'">
              <hite-input v-model="propForm.length" placeholder="请输入"></hite-input>
            </hite-form-item>
            <hite-form-item label="小数位数" prop="decimals" v-if="propForm.dataType === 'FLOAT' || propForm.dataType === 'DOUBLE'">
              <hite-input v-model="propForm.decimals" placeholder="请输入"></hite-input>
            </hite-form-item>
            <hite-form-item label="关系类型" prop="asset.relationType" v-if="propForm.dataType == 'COMPONENT'">
              <hite-select v-model="propForm.asset.relationType" :enum="'meta_relation_type'"
                placeholder="请选择"></hite-select>
            </hite-form-item>
            <hite-form-item label="字典" prop="asset.relationType" v-if="propForm.dataType == 'ENUM'">
              <enum-select v-model="propForm.settings.enum" placeholder="请选择"></enum-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="部件" prop="asset.name" v-if="propForm.dataType == 'COMPONENT'">
              <meta-select v-model="propForm.asset.name" template="component"></meta-select>   
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12" v-if="propForm.dataType !== 'COMPONENT'">
            <hite-form-item label="默认值" prop="defaultValue">
              <hite-input v-model="propForm.defaultValue" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-form-item label="描述" prop="description">
            <hite-input v-model="propForm.description" placeholder="请输入" type="textarea" maxlength="255" :rows="3">
            </hite-input>
          </hite-form-item>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPropertiesDel()">取消</hite-button>
        <hite-button type="primary" @click="dialogPropertiesAdd">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="属性" :visible.sync="propDetailVisible" width="1000" :close-on-click-modal="false"
      :close-on-press-escape="false" destroy-on-close>
      <hite-form :model="propDetailData" label-position="right" label-width="120px" ref="form2" class="dialog-form">
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="属性标识">
              <hite-input v-model="propDetailData.name" :readonly="true"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="标记">
              <hite-select v-model="propDetailData.flag" enum="system_flag" disabled></hite-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="属性名称">
              <hite-input v-model="propDetailData.label" :readonly="true"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="非空">
              <hite-checkbox v-model="propDetailData.notNull" disabled></hite-checkbox>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="数据类型">
              <hite-select v-model="propDetailData.dataType" enum="meta_property_type" disabled></hite-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12" v-if="propDetailData.dataType !== 'COMPONENT'">
            <hite-form-item label="字符长度">
              <hite-input v-model="propDetailData.length" :readonly="true"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12" v-else>
            <hite-form-item label="部件">
              <meta-select v-model="propDetailData.asset.name" template="component" readonly></meta-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row v-if="propDetailData.dataType !== 'COMPONENT'">
          <hite-col :span="12">
            <hite-form-item label="小数位数"
              v-if="propDetailData.dataType === 'FLOAT' || propDetailData.dataType === 'DOUBLE'">
              <hite-input v-model="propDetailData.decimals" :readonly="true"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="默认值">
              <hite-input v-model="propDetailData.defaultValue" :readonly="true"></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row v-else>
          <hite-col :span="12">
            <hite-form-item label="关系类型">
              <hite-select v-model="propDetailData.asset.relationType" :options="relationTypeOptions"
                disabled></hite-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-form-item label="描述">
            <hite-input v-model="propDetailData.description" type="textarea" maxlength="255" :readonly="true" :rows="3">
            </hite-input>
          </hite-form-item>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="propDetailVisible = false">取消</hite-button>
        <hite-button type="primary" @click="propDetailVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="部件类型" :visible.sync="dialogComponentTypeVisible" width="1275px" height="80%" destroy-on-close>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="componentTypeTableConfig" :page="componentTypePage"
            @load="getComponentTypeList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogComponentTypeVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmComponentType">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-show="false" type="websocket" topics="meta_class_resource" @beep="getTreeData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.assetMeta-container {
  .search-wrapper {
    display: flex;
    align-items: center;
    margin-bottom: 11px;

    .el-icon {
      font-size: 16px;
      padding: 5px;
      margin-left: 5px;
    }
  }

  .left-flexible-wrapper {
    .filter-tree {
      background-color: transparent;
    }
  }


  .right-flexible-wrapper {
    .left-tab {
      display: flex;
      align-items: stretch;
      border-radius: 8px 0 0 8px;

      .el-tabs__header {
        height: auto;
      }

      .el-tabs__content {
        flex: 1;
      }
    }

    .tab-content {
      height: 100%;
    }

    .form-wrapper {
      height: 100%;

      .mo-form {
        height: 100%;
      }
    }

    .tab-content-wrapper {
      height: 100%;
    }

    .avater-col {
      // position: relative;
    }

    .avater {
      display: flex;
      //align-items: center;
    }

    .avater-img {
      width: 80px;
      height: 80px;
      border: 1px solid #495778;
      border-radius: 8px;
      background: #222631;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      cursor: pointer;

      .img-cover {
        position: absolute;
        top: -10px;
        right: -10px;
        width: 20px;
        height: 20px;
        display: none;
        background: #495778;
        border-radius: 50%;
        cursor: pointer;
        text-align: center;

        .icon-item {
          width: 14px;
          height: 14px;
          vertical-align: 0.105em;
        }
      }

      &:hover {
        border-color: #147BF4;

        .img-cover {
          display: block;
        }
      }
    }

    .avater-word {
      margin-left: 10px;
      padding: 2px;
      display: flex;
      color: #A8A8A8;
    }

    .avater-noImg {
      width: 80px;
      height: 80px;
      border: 1px dashed #55617D;
      border-radius: 8px 8px 8px 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
    }

    .resource-list {
      margin-top: 10px;
      .resource-item {
        padding: 10px 0px;
        border: 1px solid var(--el-collapse-item-border-color);
        position: relative;
        .item-del {
          position: absolute;
          top: 8px;
          right: 8px;
          display: none;
        }
        &:hover {
          .item-del {
            display: block;
          }
        }
      }
    }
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
</style>
<style lang="scss" scoped>
.dialog-wrapper {
  height: 100%;
}

.dashBoard-table {
  margin-left: 24px;
  margin-right: 24px;
  flex: 1;
  overflow: auto;
}
</style>