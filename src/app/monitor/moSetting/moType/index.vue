<template>
  <div class="container moType-container">
    <left-right-template
      :leftWidth="260"
      height="100%"
      containerBackGroundColor="#2C303B"
    >
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键词搜索"
            v-model="filterText"
            style="flex: 1; height: 32px"
          >
            <i slot="suffix" class="el-input__icon el-icon-search"></i>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree
            class="filter-tree"
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            node-key="name"
            default-expand-all
            :filter-node-method="filterNode"
            @node-click="moNodeClick"
            :render-content="renderContent"
            ref="tree"
          >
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
              <hite-form
              :model="form"
              :rules="rules"
              label-position="right"
              label-width="120px"
              ref="form"
              class="mo-form"
              >
              <div class="tab-content-wrapper">
                  <el-tabs v-model="tabName" tab-position="left" class="left-tab" >
                    <el-tab-pane label="概况" name="overview" class="left-tab-pane">
                      <div class="right-tab-content">
                        <hite-collapse v-model="activeNames">
                          <hite-collapse-item :title="'基本信息'" name="1">
                            <main class="content">
                              <hite-row>
                                <hite-col :span="12">
                                  <hite-row>
                                    <hite-form-item label="类型标识" prop="name">
                                      <hite-input
                                        v-model="form.name"
                                        ref="form1"
                                        :disabled="true"
                                        placeholder="请输入"
                                      ></hite-input>
                                    </hite-form-item>
                                  </hite-row>
                                  <hite-row>
                                    <hite-form-item label="类型名称" prop="label">
                                      <hite-input
                                        v-model="form.label"
                                        placeholder="请输入"
                                      ></hite-input>
                                    </hite-form-item>
                                  </hite-row>
                                </hite-col>
                                <hite-col :span="12" class="avater-col">
                                  <hite-row>
                                    <hite-form-item label="类型图标">
                                      <div class="avater">
                                        <img-sele-upload @finish="upfinish" category="motype.icon" ref="imgupload">
                                          <div class="avater-img" v-if="form.icon">
                                            <img :src="'ops/api/v1/icon/download/' + form.icon" style="height: 100%; width: 100%; border-radius: 8px;" />
                                            <div class="img-cover" @click.stop="deleteImg">
                                              <svg-icon
                                                class="icon-item white-close"
                                                icon-class="white-close"
                                                title="关闭"
                                              />
                                            </div>
                                          </div>
                                          <div class="avater-noImg" v-else>
                                            <svg-icon
                                              icon-class="close-white"
                                              style="transform: rotate(45deg); width: 16px; height: 16px;"
                                            ></svg-icon>
                                          </div>
                                        </img-sele-upload>
                                        <div class="avater-word" v-if="!form.icon">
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
                                    <hite-input
                                      :value="form.parent? resourceList[form.parent].label: ''"
                                      :readonly="true"
                                    ></hite-input>
                                  </hite-form-item>
                                </hite-col>
                              </hite-row>
                              <hite-row>
                                <hite-form-item label="描述" prop="description">
                                  <hite-input
                                    v-model="form.description"
                                    placeholder="请输入"
                                    type="textarea"
                                    maxlength="255"
                                    :rows="3"
                                  ></hite-input>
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
                          <hite-collapse-item :title="form.label" name="2">
                            <main class="content">
                              <hite-form-item label="属性">
                                <div style="border: 1px solid #20242f">
                                  <div class="a-wrapper">
                                    <a
                                      @click="createProp"
                                      style="margin-left: 12px; color: #39adff"
                                    >
                                      <svg-icon
                                        icon-class="add"
                                        style="width: 16px; height: 16px"
                                        class-name="add"
                                      /><span style="margin-left: 4px">新增</span></a
                                    >
                                  </div>
          
                                  <hite-static-table
                                    ref="table"
                                    :value="ownPropertiesValues"
                                    :config="tableConfig"
                                  >
                                    <template v-slot:row="scope">
                                      <hite-checkbox v-if="scope.column.name =='notNull'" v-model="scope.row.notNull" disabled></hite-checkbox>
                                      <hite-link v-if="scope.column.name =='label'" type="primary" @click="openPropDialog(scope.row)">{{ scope.row.label }}</hite-link>
                                      <hite-enum v-if="scope.column.name == 'dataType'" :value="scope.row.dataType" enum="monitor_indicator_data_type" />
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
                                  <hite-static-table
                                    ref="table"
                                    :value="systemPropertiesValues"
                                    :config="tableConfigBase"
                                  >
                                    <template v-slot:row="scope">
                                      <hite-checkbox v-if="scope.column.name =='notNull'" v-model="scope.row.notNull" disabled></hite-checkbox>
                                      <hite-link v-if="scope.column.name =='label'" type="primary" @click="openPropDialog(scope.row)">{{ scope.row.label }}</hite-link>
                                      <hite-enum v-if="scope.column.name == 'dataType'" :value="scope.row.dataType" enum="monitor_indicator_data_type" />
                                    </template>
                                  </hite-static-table>
                                </div>
                              </hite-form-item>
                            </main>
                          </hite-collapse-item>
                          <hite-collapse-item :title="source? resourceList[source].label: ''" :name="(index + 4) + ''" v-for="(source, index) in Object.keys(propertiesValues)" :key="source">
                            <main class="content">
                              <hite-form-item label="属性">
                                <div style="border: 1px solid #20242f">
                                  <hite-static-table
                                    ref="table"
                                    :value="propertiesValues[source]"
                                    :config="tableConfigBase"
                                  >
                                    <template v-slot:row="scope">
                                      <hite-checkbox v-if="scope.column.name =='notNull'" v-model="scope.row.notNull" disabled></hite-checkbox>
                                      <hite-link v-if="scope.column.name =='label'" type="primary" @click="openPropDialog(scope.row)">{{ scope.row.label }}</hite-link>
                                      <hite-enum v-if="scope.column.name == 'dataType'" :value="scope.row.dataType" enum="monitor_indicator_data_type" />
                                    </template>
                                  </hite-static-table>
                                </div>
                              </hite-form-item>
                            </main>
                          </hite-collapse-item>
          
                        </hite-collapse>
                      </div>
                    </el-tab-pane>
                    <el-tab-pane label="权限" name="permission" class="left-tab-pane"></el-tab-pane>
                    <el-tab-pane label="自动发现" name="auto" class="left-tab-pane"></el-tab-pane>
                  </el-tabs>
                </div>
              </hite-form>
            </div>
          </div>
        </section>
      </div>
    </left-right-template>
    <hite-dialog
      title="提示"
      :visible.sync="dialogAddVisible"
      width="30%"
      :show-close="false"
      :close-on-click-modal="false"
      @close="dialogAddVisible = false"
      :close-on-press-escape="false"
      destroy-on-close
    >
      <hite-form
        :model="tempForm"
        :rules="tempAddRules"
        label-position="right"
        label-width="120px"
        ref="form1"
      >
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
    <hite-dialog
      :title="isPropEdit? '编辑属性': '新增属性'"
      :visible.sync="addPropertiesVisible"
      width="1000"
      :close-on-click-modal="false"
      @close="dialogPropertiesDel"
      :close-on-press-escape="false"
      destroy-on-close
    >
      <hite-form
        :model="propForm"
        :rules="propRules"
        label-position="right"
        label-width="120px"
        ref="form2"
      >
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
              <hite-select
                v-model="propForm.dataType"
                enum="meta_property_type"
                @change="dataTypeChange"
              ></hite-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12" v-if="propForm.dataType !== 'component'">
            <hite-form-item label="数据长度" prop="length">
              <hite-input v-model="propForm.length" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12" v-else>
            <hite-form-item label="部件" prop="meta.name">
              <!-- <hite-input :value="propForm.meta.label" placeholder="请选择">
                <div class="append-icon" slot="append" @click="openComponentTypeDialog">
                  <svg-icon
                    icon-class="select"
                    style="width: 16px; height: 16px"
                    class-name="icon-search"
                  />
                </div>
              </hite-input>
              <input v-model="propForm.meta.name" type="hidden" /> -->
              <metaSelect v-model="propForm.meta.name" template="component"></metaSelect>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row v-if="propForm.dataType !== 'component'">
          <hite-col :span="12">
            <hite-form-item label="小数位数" prop="decimals">
              <hite-input v-model="propForm.decimals" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="默认值" prop="defaultValue">
              <hite-input v-model="propForm.defaultValue" placeholder="请输入"></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row v-else>
          <hite-col :span="12">
            <hite-form-item label="关系类型" prop="meta.relationType">
              <hite-select v-model="propForm.meta.relationType" :options="relationTypeOptions" placeholder="请选择"></hite-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-form-item label="描述" prop="description">
            <hite-input 
              v-model="propForm.description"
              placeholder="请输入"
              type="textarea"
              maxlength="255"
              :rows="3">
            </hite-input>
          </hite-form-item>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPropertiesDel()">取消</hite-button>
        <hite-button type="primary" @click="dialogPropertiesAdd">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="属性"
      :visible.sync="propDetailVisible"
      width="1000"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
    >
      <hite-form
        :model="propDetailData"
        label-position="right"
        label-width="120px"
        ref="form2"
      >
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
            <hite-form-item label="是否为空">
              <hite-checkbox v-model="propDetailData.notNull" disabled></hite-checkbox>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="数据类型">
              <hite-select
                v-model="propDetailData.dataType"
                enum="meta_property_type"
                disabled
              ></hite-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12" v-if="propDetailData.dataType !== 'component'">
            <hite-form-item label="数据长度">
              <hite-input v-model="propDetailData.length" :readonly="true"></hite-input>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12" v-else>
            <hite-form-item label="部件">
              <!-- <hite-input v-model="propDetailData.meta.name" :readonly="true"></hite-input> -->
              <metaSelect v-model="propDetailData.meta.name" template="component" readonly></metaSelect>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row v-if="propDetailData.dataType !== 'component'">
          <hite-col :span="12">
            <hite-form-item label="小数位数">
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
              <hite-select v-model="propDetailData.meta.relationType" :options="relationTypeOptions" disabled></hite-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-form-item label="描述">
            <hite-input 
              v-model="propDetailData.description"
              type="textarea"
              maxlength="255"
              :readonly="true"
              :rows="3">
            </hite-input>
          </hite-form-item>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="propDetailVisible = false">取消</hite-button>
        <hite-button type="primary" @click="propDetailVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="部件类型" :visible.sync="dialogComponentTypeVisible" width="1275px" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="account-table">
          <hite-main-table ref="table" v-model="componentTypeTableConfig" :page="componentTypePage" @load="getComponentTypeList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogComponentTypeVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmComponentType">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.moType-container {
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

  .rightsideCollapseBody {
    // flex-direction: row;
  }

  .menuSideTop {
    // width: 259px;
    height: 48px;
    background: #3a5a98;
    border-radius: 0px 0px 0px 0px;
    opacity: 1;

    font-size: 14px;
    font-weight: 400;
    color: #ffffff;
    line-height: 22px;
    padding-top: 11px;
    padding-left: 24px;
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
  }
  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
  }
  .node-btns {
    display: flex;
    align-items: center;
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