<template>
  <div class="container sfp-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button
          v-if="ifDetailMode"
          key="edit"
          @click="goEdit"
          >编辑
        </hite-button>
        <hite-button
          v-if="ifAddMode || ifEditMode"
          key="save"
          :disabled="ifEditMode && !unsave"
          @click="save"
          >保存
        </hite-button>
        <hite-button
          v-if="ifEditMode"
          key="add"
          @click="goAdd"
          >新增
        </hite-button>
      </div>
      <section class="main-content">
        <hite-collapse>
          <hite-form
            ref="form"
            :model="form"
            :disabled="ifDetailMode"
            label-width="100px"
            :rules="rules"
          >
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="型号" prop="model">
                      <hite-input v-model="form.model" :placeholder="iptPlaceholder" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
                        disabled
                        placeholder="自定义"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="厂商" prop="manufacturer">
                      <hite-input
                        v-model="form.manufacturer"
                        :placeholder="iptPlaceholder"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="阈值" name="2">
              <main class="content">
                <hite-row>
                  <hite-col class="threshold-col" :span="24">
                    <hite-form-item
                      class="threshold-form-item"
                      label="功率"
                      prop="rxPower"
                    >
                      <hite-static-table
                        :config="rxPowerTableConfig"
                        :value="rxPowerList"
                      >
                        <template v-slot:row="scope">
                          <template
                            v-if="
                              isRxPowerNumberCol({ name: scope.column.name })
                            "
                          >
                            <hite-form-item
                              class="form-item-input-number"
                              label=""
                              :key="scope.row[scope.column.name]"
                              :prop="scope.row[scope.column.name]"
                            >
                              <el-input-number
                                v-model="form[scope.row[scope.column.name]]"
                                :max="99999"
                                :controls="false"
                                :placeholder="iptPlaceholder"
                                @focus="handleIptNumFocus"
                              />
                            </hite-form-item>
                          </template>
                        </template>
                      </hite-static-table>
                    </hite-form-item>
                  </hite-col>
                  <hite-col class="threshold-col" :span="24">
                    <hite-form-item
                      class="threshold-form-item"
                      label="温度"
                      prop="temp"
                    >
                      <hite-static-table
                        :config="tempTableConfig"
                        :value="tempList"
                      >
                        <template v-slot:row="scope">
                          <template
                            v-if="isTempNumberCol({ name: scope.column.name })"
                          >
                            <hite-form-item
                              class="form-item-input-number"
                              label=""
                              :key="scope.row[scope.column.name]"
                              :prop="scope.row[scope.column.name]"
                            >
                              <el-input-number
                                v-model="form[scope.row[scope.column.name]]"
                                :max="99999"
                                :controls="false"
                                :placeholder="iptPlaceholder"
                                @focus="handleIptNumFocus"
                              />
                            </hite-form-item>
                          </template> </template
                      ></hite-static-table>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </section>
    </section>
  </div>
</template>

<script src="./detail.js"></script>

<style lang="scss" scoped>
.sfp-detail {
  .threshold-col {
    .threshold-form-item {
      margin-top: 15px;
      margin-bottom: 0;
    }
    &:first-child {
      .threshold-form-item {
        margin-top: 0;
      }
    }
  }

  .form-item-input-number {
    padding-right: 18px !important;
    padding-left: 18px;
    margin-top: 2px;
    margin-bottom: 2px;
    ::v-deep {
      .el-input-number {
        width: 100%;
      }
    }
  }
}
</style>
