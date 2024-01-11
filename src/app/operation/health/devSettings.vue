<template>
  <div class="container health-dev-settings-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="saveSettings">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-collapse>
          <hite-collapse-item title="参数设置" name="1">
            <main class="content">
              <hite-row v-for="category in settings" :key="category.name">
                <hite-col :span="1" style="margin-top: 10px">
                  {{ category.label }}
                </hite-col>
                <hite-col :span="23">
                  <div class="static-table-container">
                    <el-row>
                      <hite-row style="border: 1px solid #D9D9D9;border-bottom: none;">
                        <hite-col :span="1" style="margin: 10px 0 0 10px">
                          <i style="color: #F56C6C; margin: 4px;">*</i><span>权重(%)</span>
                        </hite-col>
                        <hite-col :span="4" style="margin: 5px">
                          <el-input v-model="category['weight']"></el-input>
                        </hite-col>
                      </hite-row>
                    </el-row>
                    <div class="table-wrapper">
                      <el-table :ref="category.name" :highlight-current-row="false" fit
                                :stripe="false" border lazy :data="category.itemList"
                                @selection-change="handleEnable(category,$event)"
                                header-row-class-name="headerRowClassName"
                                :row-class-name="handleRowClass"
                                :class="['static-table-wrapper', { 'no-hover': false }]">
                        <el-table-column type="selection" fixed="left" label width="50" align="center"
                                         :selectable="()=>true">
                        </el-table-column>
                        <el-table-column :show-overflow-tooltip="true" :sortable="false" prop="'params'" width="250"
                                         min-width="250">
                          <template slot="header"><span class="table-header-title">参数</span></template>
                          <template slot-scope="scope">{{scope.row.params}}</template>
                        </el-table-column>
                        <el-table-column :show-overflow-tooltip="true" :sortable="false" prop="'description'"
                                         min-width="100">
                          <template slot="header"><span class="table-header-title">描述</span></template>
                          <template slot-scope="scope">{{scope.row.description}}</template>
                        </el-table-column>
                        <el-table-column :show-overflow-tooltip="true" :sortable="false" prop="'conditions'"
                                         width="250">
                          <template slot="header"><span class="table-header-title">条件</span></template>
                          <template slot-scope="scope">
                            <hite-select v-if="scope.row['editable'] && scope.row['enable']" v-model="scope.row.conditions" enum="health_settings_condition"></hite-select>
                            <span v-else>&nbsp; -</span>
                          </template>
                        </el-table-column>
                        <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'value'" width="250"
                                         min-width="250">
                          <template slot="header"><span class="table-header-title">阈值</span><i style="color: #F56C6C; margin-left: 4px;">*</i></template>
                          <template slot-scope="scope">
                            <span class="col-template" style="white-space: nowrap">
                              <hite-row v-if="scope.row['editable'] && scope.row['enable']">
                                <hite-col :span="scope.row['unit']?19:24">
                                  <el-input v-model="scope.row['value']"></el-input>
                                </hite-col>
                                <hite-col :span="5" v-if="scope.row['unit']" style="padding: 5px 0 0 5px">
                                  <span>
                                    {{ scope.row['unit'] }}
                                  </span>
                                </hite-col>
                              </hite-row>
                              <span v-else>&nbsp; -</span>
                            </span>
                          </template>
                        </el-table-column>
                        <el-table-column :show-overflow-tooltip="false" :sortable="false" prop="'value'" width="200"
                                         min-width="200">
                          <template slot="header"><span class="table-header-title">权重(%)</span><i style="color: #F56C6C; margin-left: 4px;">*</i></template>
                          <template slot-scope="scope">
                            <el-input v-model="scope.row['weight']" v-if="scope.row['enable']"></el-input>
                            <span v-else>&nbsp; -</span>
                          </template>
                        </el-table-column>
                      </el-table>
                    </div>
                  </div>
                </hite-col>
              </hite-row>
            </main>
          </hite-collapse-item>
        </hite-collapse>

      </section>
    </section>
  </div>
</template>

<script src="./devSettings.js">
</script>

<style lang="scss" scoped>
.health-dev-settings-container {
  .static-table-container{
    margin-bottom: 10px;
  }
}

::v-deep {
  .enabled-item {
    background-color: #FFFFFF!important;
  }

  .not-enabled-item {
    background-color: #FAFAFA!important;
  }
}

</style>
