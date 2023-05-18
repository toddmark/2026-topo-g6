<template>
  <div class="container componentTypeDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" permission="monitor:componentType:add" @click="goAdd">新增</hite-button>
        <hite-button type="primary" permission="monitor:componentType:edit" @click="goEdit">编辑</hite-button>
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
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="标识" prop="name">
                      <hite-input v-model="form.name" readonly></hite-input>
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
                      <hite-input v-model="form.label" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="图标" prop="icon">
                      <div class="avater">
                        <img-sele-upload @finish="upfinish" category="componenttype.icon" disabled>
                          <div class="avater-img" v-if="form.icon">
                            <img :src="'ops/api/v1/icon/download/' + form.icon" style="height: 100%; width: 100%;" />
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
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="属性" name="2">
              <main class="content">
                <hite-form-item label="属性" prop="properties">
                  <div style="border: 1px solid #20242f">
                    <hite-static-table
                      ref="table"
                      :value="propertiesArray"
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
          </hite-collapse>
        </hite-form>
      </section>
    </section>
</div>

</template>

<script src="./componentTypeDetail.js">

</script>

<style lang="scss" scoped>
  .componentTypeDetail-container {
    .avater-col {
      // position: relative;
    }
    .avater {
      display: flex;
      //align-items: center;
    }
    .avater-img {
      width: 75px;
      height: 75px;
      border: 1px solid #55617D;
      border-radius: 8px 8px 8px 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      cursor: pointer;
    }
    .avater-word {
      margin-left: 10px;
      padding: 2px;
      display: flex;
      color: #A8A8A8;
    }
    .avater-noImg {
      width: 75px;
      height: 75px;
      border: 1px dashed #55617D;
      border-radius: 8px 8px 8px 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
    }
  }
</style>