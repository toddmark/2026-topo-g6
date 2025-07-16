<template>
  <div class="container componentTypeEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button key="save" @click="save" :disabled="!unsave">保存</hite-button>
        <hite-button key="add" @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="标识" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="label">
                      <hite-input v-model="form.label" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="属性" name="2">
              <main class="content">
                <hite-form-item label="属性" prop="properties">
                  <div>
                    <div class="a-wrapper">
                      <a
                        @click="createProperties"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <span style="margin-left: 4px">新增</span></a
                      >
                    </div>

                    <hite-static-table
                      ref="table"
                      :value="propertiesArray"
                      :config="tableConfig"
                    >
                      <template v-slot:row="scope">
                        <hite-checkbox v-if="scope.column.name =='notNull'" v-model="scope.row.notNull" disabled></hite-checkbox>
                        <hite-cell-tooltip
                          v-if="scope.column.name =='label'"
                          :value="scope.row.label"
                          is-link
                          @click="openPropDialog(scope.row)"
                        />
                        <!-- <hite-enum v-if="scope.column.name == 'dataType'" :value="scope.row.dataType" enum="monitor_indicator_data_type" /> -->
                      </template>
                    </hite-static-table>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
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
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="标识" prop="name">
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
            <hite-form-item label="名称" prop="label">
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
                :ignore="['COMPONENT']"
              ></hite-select>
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
            <hite-form-item
              label="小数位数"
              prop="decimals"
              v-if="
                propForm.dataType === 'FLOAT' || propForm.dataType === 'DOUBLE'
              "
            >
              <hite-input-number
                v-model="propForm.decimals"
                placeholder="请输入"
                :max="10"
                :min="0"
                :controls="false"
              ></hite-input-number>
            </hite-form-item>
            <hite-form-item label="字典" prop="meta.relationType" v-if="propForm.dataType == 'ENUM'">
              <enum-select v-model="propForm.settings.enum" placeholder="请选择"></enum-select>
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
        <hite-button type="default" @click="dialogPropertiesDel()">取消</hite-button>
        <hite-button @click="dialogPropertiesAdd">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="属性"
      :visible.sync="propDetailVisible"
      width="1000"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      @close="propDetailVisible = false"
    >
      <hite-form
        :model="propDetailData"
        :rules="propRules"
        label-position="right"
        label-width="120px"
        ref="form2"
        class="dialog-form"
        >
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="标识" prop="name">
              <hite-input v-model="propDetailData.name" readonly></hite-input>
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
            <hite-form-item label="名称" prop="label">
              <hite-input v-model="propDetailData.label" readonly></hite-input>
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
            <hite-form-item label="数据类型" prop="dataType">
              <hite-select
                v-model="propDetailData.dataType"
                enum="meta_property_type"
                disabled
              ></hite-select>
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
            <hite-form-item label="字符长度" prop="length" v-if="propForm.dataType == 'STRING'">
              <hite-input v-model="propForm.length" readonly></hite-input>
            </hite-form-item>
            <hite-form-item label="小数位数" prop="decimals"
              v-if="propForm.dataType === 'FLOAT' || propForm.dataType === 'DOUBLE'">
              <hite-input v-model="propForm.decimals" readonly></hite-input>
            </hite-form-item>
            <hite-form-item label="字典" prop="meta.relationType" v-if="propForm.dataType == 'ENUM'">
              <enum-select v-model="propForm.settings.enum" disabled></enum-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-form-item label="描述" prop="description">
            <hite-input
              v-model="propDetailData.description"
              type="textarea"
              maxlength="255"
              readonly
              :rows="3">
            </hite-input>
          </hite-form-item>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="propDetailVisible = false">取消</hite-button>
        <hite-button @click="propDetailVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./edit.js">

</script>

<style lang="scss" scoped>
  .componentTypeEdit-container {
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
</style>
