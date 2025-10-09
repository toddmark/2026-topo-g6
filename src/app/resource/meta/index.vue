<template>
  <div class="container moType-container" v-loading="loading">
    <left-right-template :leftWidth="230" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="name" default-expand-all :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
            @node-click="metaChange" :render-content="renderContent" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="btns-wrapper">
          <hite-button @click="saveMoType" :disabled="!unsave">保存</hite-button>
        </div>
        <section class="right-flexible-wrapper">
          <div v-if="!loading" class="tab-content">
            <div class="form-wrapper">
              <hite-form :model="meta" :rules="rules" label-position="right" label-width="120px" ref="meta"
                class="mo-form">
                <div class="tab-content-wrapper">
                  <el-tabs v-model="tabName" type="card">
                    <el-tab-pane label="概况" name="overview" class="left-tab-pane">
                      <div class="right-tab-content">
                        <hite-collapse>
                          <hite-collapse-item :title="'基本信息'" name="1">
                            <main class="content">
                              <hite-row>
                                <hite-col :span="12">
                                  <hite-form-item label="类型标识" prop="name">
                                    <hite-input v-model="meta.name" ref="form1" :disabled="true"
                                      placeholder="请输入"></hite-input>
                                  </hite-form-item>
                                  <hite-form-item label="类型名称" prop="label">
                                    <hite-input v-model="meta.label" placeholder="请输入"></hite-input>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col v-if="isShowAvatar" :span="12" class="avater-col">
                                  <hite-form-item label="图标">
                                    <div class="avater">
                                      <img-setting v-if="meta.name != null && meta.name != ''" v-model="meta.icon"
                                        :category="'meta.' + meta.name" :auto-commit="true">
                                        <template #blank>
                                          <svg-icon :icon-class="noImageIconClass"
                                            style="transform: rotate(45deg); width: 40px; height: 40px;"></svg-icon>
                                        </template>
                                      </img-setting>
                                      <div class="avater-word" v-if="!meta.icon">
                                        <span>(请上传图片,尺寸24*24像素)</span>
                                      </div>
                                    </div>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col :span="12">
                                  <hite-form-item label="父类型" prop="parent">
                                    <hite-input :value="meta.parent ? resourceList[meta.parent].label : ''"
                                      :readonly="true"></hite-input>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col v-if="isNotAbstraction" :span="12">
                                  <hite-form-item label="名称格式" prop="labelFormat">
                                    <hite-input v-model="meta.settings.labelFormat"></hite-input>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col :span="12" v-if="isAbstraction">
                                  <hite-form-item label="隐藏子类型" prop="hidden">
                                    <el-checkbox v-model="meta.settings.hidden"></el-checkbox>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col :span="12">
                                  <hite-form-item label="配置表单" prop="form">
                                    <form-select v-model="meta.settings.form.config" :category="'resource'"
                                      :meta="meta.name"></form-select>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col :span="12">
                                  <hite-form-item label="性能表单" prop="form">
                                    <form-select v-model="meta.settings.form.performance" :category="'resource'"
                                      :meta="meta.name"></form-select>
                                  </hite-form-item>
                                </hite-col>
                                <hite-col :span="12">
                                  <hite-form-item label="禁用" prop="disabled">
                                    <el-checkbox v-model="meta.disabled" @change="checkHasResources"></el-checkbox>
                                  </hite-form-item>
                                </hite-col>
                              </hite-row>
                              <hite-row>
                                <hite-form-item label="描述" prop="description">
                                  <hite-input v-model="meta.description" placeholder="请输入" type="textarea" maxlength="255"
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
                        <hite-collapse>
                          <template v-for="(source, index) in __getMetaBloods(meta.name)">
                            <hite-collapse-item :title="resourceList[source] && resourceList[source].label" :name="index + ''" :key="source"
                              v-if="source == meta.name || (propertiesValues[source] && propertiesValues[source].length > 0)">
                              <main class="content">
                                <hite-form-item label="属性">
                                  <div>
                                    <div class="a-wrapper" v-if="source == meta.name">
                                      <a @click="createProp" style="margin-left: 12px; color: #39adff">
                                        <span style="margin-left: 4px">新增</span></a>
                                    </div>
                                    <hite-static-table ref="table" :value="propertiesValues[source]"
                                      :config="tableConfig">
                                      <template v-slot:row="scope">
                                        <hite-checkbox v-if="scope.column.name == 'notNull'" v-model="scope.row.notNull"
                                          disabled></hite-checkbox>
                                        <hite-link v-if="scope.column.name == 'label'" type="primary"
                                          @click="openPropDialog(scope.row)">{{ scope.row.label }}</hite-link>
                                        <template v-if="scope.column.name == 'defaultValue'">
                                          <template v-if="scope.row.dataType === 'BOOLEAN'">
                                            {{ scope.row.defaultValue == '1'? 'TRUE(1)': 'FALSE(0)' }}
                                          </template>
                                          <template v-else>
                                            {{ (scope.row.defaultValue == null || scope.row.defaultValue === '')? '--': scope.row.defaultValue }}
                                          </template>
                                        </template>
                                      </template>
                                    </hite-static-table>
                                  </div>
                                </hite-form-item>
                              </main>
                            </hite-collapse-item>
                          </template>
                        </hite-collapse>
                      </div>
                    </el-tab-pane>
                    <!-- <el-tab-pane label="权限" name="permission" class="left-tab-pane">
                      <div class="right-tab-content">
                        <hite-collapse>
                          <hite-collapse-item :title="'数据权限'" name="1">
                            <main class="content">
                              <hite-form-item label="权限" prop="permissions">
                                <data-permission ref="dataPermission" v-model="meta.permission.permissions" :meta="meta" @add="changeUnsave2True" @delete="changeUnsave2True"></data-permission>
                              </hite-form-item>
                            </main>
                          </hite-collapse-item>
                        </hite-collapse>
                      </div>
                    </el-tab-pane> -->
                    <!-- <el-tab-pane label="自动发现" name="auto" class="left-tab-pane"></el-tab-pane> -->
                  </el-tabs>
                </div>
              </hite-form>
            </div>
          </div>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="提示" :visible.sync="dialogAddVisible" width="30%" @close="dialogDel">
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
        <hite-button type="default" @click="dialogDel()">取消</hite-button>
        <hite-button @click="dialogAdd">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog :title="isPropEdit ? '编辑属性' : '新增属性'" :visible.sync="addPropertiesVisible" width="60%" @close="dialogPropertiesDel">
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
            <hite-form-item label="默认值" prop="defaultValue" v-if="propForm.dataType == 'STRING'">
              <hite-input v-model="propForm.defaultValue" placeholder="请输入"></hite-input>
            </hite-form-item>
            <hite-form-item label="默认值" prop="defaultValue" v-if="propForm.dataType == 'BOOLEAN'">
              <hite-radio-group v-model="propForm.defaultValue"
                :options="[{ value: '0', label: 'FALSE(0)' }, { value: '1', label: 'TRUE(1)' }]"></hite-radio-group>
            </hite-form-item>
            <hite-form-item label="默认值" prop="defaultValue" v-if="propForm.dataType == 'IP'">
              <hite-ip-address v-model="propForm.defaultValue"></hite-ip-address>
            </hite-form-item>
            <hite-form-item label="默认值" prop="defaultValue" v-if="propForm.dataType == 'TIMESTAMP'">
              <el-row>
                <el-col :span="16">
                  <hite-input v-if="propForm.defaultValue == '${CURRENT_TIMESTAMP}'" v-model="propForm.defaultValue"
                    disabled></hite-input>
                  <el-date-picker v-else v-model="propForm.defaultValue" type="datetime"
                    value-format="yyyy-MM-dd HH:mm:ss" placeholder="选择日期时间" class="time-picker"></el-date-picker>
                </el-col>
                <el-col :span="8" style="padding-left: 10px">
                  <el-checkbox v-model="defaultDate">当前时间</el-checkbox></el-col>
              </el-row>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="字符长度" prop="length" v-if="propForm.dataType == 'STRING'">
              <hite-input v-model="propForm.length" placeholder="请输入"></hite-input>
            </hite-form-item>
            <hite-form-item label="小数位数" prop="decimals"
              v-if="propForm.dataType === 'FLOAT' || propForm.dataType === 'DOUBLE'">
              <hite-input v-model="propForm.decimals" placeholder="请输入"></hite-input>
            </hite-form-item>
            <hite-form-item label="关系类型" prop="meta.relationType" v-if="propForm.dataType == 'COMPONENT'">
              <hite-select v-model="propForm.meta.relationType" :enum="'meta_relation_type'"
                placeholder="请选择"></hite-select>
            </hite-form-item>
            <hite-form-item label="字典" prop="meta.relationType" v-if="propForm.dataType == 'ENUM'">
              <enum-select v-model="propForm.settings.enum" placeholder="请选择"></enum-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="部件" prop="meta.name" v-if="propForm.dataType == 'COMPONENT'">
              <meta-select v-model="propForm.meta.name" template="component"></meta-select>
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
        <hite-button type="default" @click="dialogPropertiesDel()">取消</hite-button>
        <hite-button @click="dialogPropertiesAdd">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="属性" :visible.sync="propDetailVisible" width="1000" @close="propDetailVisible = false">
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

          <hite-col :span="12">
            <hite-form-item label="默认值" v-if="propDetailData.dataType == 'STRING'">
              <hite-input v-model="propDetailData.defaultValue" :readonly="true"></hite-input>
            </hite-form-item>
            <hite-form-item label="默认值" v-if="propDetailData.dataType == 'BOOLEAN'">
              <hite-radio-group v-model="propDetailData.defaultValue"
                :options="[{ value: '0', label: 'FALSE(0)' }, { value: '1', label: 'TRUE(1)' }]" disabled></hite-radio-group>
            </hite-form-item>
            <hite-form-item label="默认值" v-if="propDetailData.dataType == 'IP'">
              <hite-ip-address v-model="propDetailData.defaultValue" :readonlys="[true, true, true, true]"></hite-ip-address>
            </hite-form-item>
            <hite-form-item label="默认值" v-if="propDetailData.dataType == 'TIMESTAMP'">
              <hite-row>
                <hite-col :span="16">
                  <hite-input v-if="propDetailData.defaultValue == '${CURRENT_TIMESTAMP}'" v-model="propDetailData.defaultValue"
                    disabled></hite-input>
                  <el-date-picker v-else v-model="propDetailData.defaultValue" type="datetime"
                    value-format="yyyy-MM-dd HH:mm:ss" :readonly="true" disabled></el-date-picker>
                </hite-col>
                <hite-col :span="8" style="padding-left: 10px">
                  <hite-checkbox v-model="defaultDate" disabled>当前时间</hite-checkbox></hite-col>
              </hite-row>
            </hite-form-item>
          </hite-col>

          <hite-col :span="12">
            <hite-form-item label="字符长度" v-if="propDetailData.dataType == 'STRING'">
              <hite-input v-model="propDetailData.length" :readonly="true"></hite-input>
            </hite-form-item>
            <hite-form-item label="小数位数"
              v-if="propDetailData.dataType === 'FLOAT' || propDetailData.dataType === 'DOUBLE'">
              <hite-input v-model="propDetailData.decimals"  :readonly="true"></hite-input>
            </hite-form-item>
            <hite-form-item label="关系类型" v-if="propDetailData.dataType == 'COMPONENT'">
              <hite-select v-model="propDetailData.meta.relationType" :enum="'meta_relation_type'"
                disabled></hite-select>
            </hite-form-item>
            <hite-form-item label="字典" v-if="propDetailData.dataType == 'ENUM'">
              <enum-select v-model="propDetailData.settings.enum" disabled></enum-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="部件" v-if="propDetailData.dataType == 'COMPONENT'">
              <meta-select v-model="propDetailData.meta.name" template="component" readonly></meta-select>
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
        <hite-button type="default" @click="propDetailVisible = false">取消</hite-button>
        <hite-button @click="propDetailVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="部件类型" :visible.sync="dialogComponentTypeVisible" width="1275px" height="80%" @close="dialogComponentTypeVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="componentTypeTableConfig" :page="componentTypePage"
            @load="getComponentTypeList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogComponentTypeVisible = false">取消</hite-button>
        <hite-button @click="confirmComponentType">确定</hite-button>
      </div>
    </hite-dialog>
    <!-- <hite-beeper type="websocket" topics="meta_class_resource" @beep="refreshResourceTree"></hite-beeper> -->
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.moType-container {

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

  .el-collapse-item:last-child {
    margin-bottom: 0;
  }
}
</style>
<style lang="scss" scoped>
.dialog-wrapper {
  height: 100%;
}

::v-deep {
  .el-tree-node__content {
    width: 100%;
  }

  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    overflow: hidden;

    .label-icon {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .node-btns {
      display: none;
      align-items: center;
    }
    &:hover {
      .node-btns {
        display: flex;
      }
    }
  }
}

.dashBoard-table {
  margin-left: 24px;
  margin-right: 24px;
  flex: 1;
  overflow: auto;
}
.time-picker {
  width: 100%;
  ::v-deep {
    .el-input__prefix {
      line-height: 32px;
    }
  }
}
</style>
