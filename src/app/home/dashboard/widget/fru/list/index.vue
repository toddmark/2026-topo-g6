<template>
  <div class="fru-container">
    <div class="fru-list" v-if="form && form.length > 0">
      <template v-for="(groupItem, groupIndex) in form">
        <div class="divider-line" v-if="groupIndex > 0" :key="groupIndex + '_divider'"></div>
        <div :class="['fru-group',{'collapsed': collapseStateObj['collapse' + groupIndex]}]" :key="groupIndex">
          <div class="left-collapse">
            <div :class="['collapse-icon', {'collapsed': collapseStateObj['collapse' + groupIndex]}]" @click="collapseGroup(groupIndex)">
              <i class="el-icon el-icon-arrow-right"></i>
            </div>
          </div>
          <div class="right-row-section" v-if="!collapseStateObj['collapse' + groupIndex]">
            <div class="fru-row" v-for="rowIndex in Math.ceil(groupItem.list.length / settingData.layout)" :key="groupIndex + '#' + rowIndex">
              <div class="fru-row-wrapper">
                <!-- 最后一行，有可能模块数量不够，凑些占位元素 -->
                <template v-if="rowIndex === Math.ceil(groupItem.list.length / settingData.layout)">
                  <div class="fru-item" v-for="(item, index) in groupItem.list.slice(settingData.layout*(rowIndex-1))" :key="'item'+(settingData.layout*(rowIndex-1)+ index)">
                    <div class="fru-icon">
                      <hite-img :code="item.fruFileCode"  style="width: 100%; height: 100%;"/>
                    </div>
                    <div class="fru-info">
                      <div class="fru-info-item">
                        <hite-tooltip effect="dark" :content="'标识：' + item.fruTypeName" placement="top-start">
                          <span class="info-text">{{ '标识：' + item.fruTypeName }}</span>
                        </hite-tooltip>
                      </div>
                      <div class="fru-info-item" v-for="(attrItem, attrIndex) in item.fruAttributeList" :key="attrIndex">
                        <hite-tooltip effect="dark" :content="attrItem.key + '：' + attrItem.value" placement="top-start">
                          <span class="info-text">{{ attrItem.key + '：' + attrItem.value }}</span>
                        </hite-tooltip>
                      </div>
                    </div>
                  </div>
                  <div class="fru-item-hidden" v-for="n in (settingData.layout - (groupItem.list.length - settingData.layout*(rowIndex - 1)))" :key="n"></div>
                </template>
                <template v-else>
                  <div class="fru-item" v-for="(item, index) in groupItem.list.slice(settingData.layout*(rowIndex-1), settingData.layout*(rowIndex))" :key="'item'+(settingData.layout*(rowIndex-1)+ index)">
                    <div class="fru-icon">
                      <hite-img :code="item.fruFileCode"  style="width: 100%; height: 100%;"/>
                    </div>
                    <div class="fru-info">
                      <div class="fru-info-item">
                        <hite-tooltip effect="dark" :content="'标识：' + item.fruTypeName" placement="top-start">
                          <span class="info-text">{{ '标识：' + item.fruTypeName }}</span>
                        </hite-tooltip>
                      </div>
                      <div class="fru-info-item" v-for="(attrItem, attrIndex) in item.fruAttributeList" :key="attrIndex">
                        <hite-tooltip effect="dark" :content="attrItem.key + '：' + attrItem.value" placement="top-start">
                          <span class="info-text">{{ attrItem.key + '：' + attrItem.value }}</span>
                        </hite-tooltip>
                      </div>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
          <div class="right-collapse-section" v-else>{{ groupItem.label + '(' + groupItem.list.length + ')' }}</div>
        </div>

      </template>
    </div>
    <no-data v-else-if="isBeeper"></no-data>
    <div class="review-original-text" @click="showOriginalText" v-if="isDevRole">原文</div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintChart" ></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
    <fru-table-dialog ref="fruTableDialog"/>
  </div>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import errNotice from "@/app/home/components/err-notice/index.vue"
import noData from "@/app/home/components/no-data"
import FruTableDialog from "@/app/home/dashboard/widget/fru/components/FruTableDialog.vue";

export default {
  name: "formChart",
  components: {
    errNotice,
    noData,
    FruTableDialog,
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      root: "",
      form: [],
      isBeeper: false,
      collapseStateObj: {},
      isDevRole: false
    };
  },
  mounted() {
    this.checkIsDev()
    this.init();
  },
  methods: {
    init() {
      this.$nextTick(() => {
        this.repaintChart().then(() => {
          this.isBeeper = true
        })
      })
    },
    repaintChart() {
      return widgetService.queryWidgetByName.call(this, 'fru', {
        resourceId: this.settingData.resourceId,
        fruType: this.settingData.fruType.length > 0? this.settingData.fruType.join(','): null,
        config: this.settingData,
      }).then(res => {
        if(res.status == 200) {
          const datas = res.data
          const fryTypes = []
          const fruTypeOptions = this.getEnumOptions('fru_type_enum')
          fruTypeOptions.forEach(option => {
            if(this.settingData.fruType.includes(option.value)) {
              fryTypes.push({
                name: option.value,
                label: option.label,
                list: []
              })
            }
          })
          datas.forEach(item => {
            const fryType = fryTypes.find(type => type.name === item.fruType)
            if(fryType) {
              fryType.list.push(item)
            }
          })
          this.form = fryTypes.filter(fryType => fryType.list && fryType.list.length > 0)
          for(let i = 0; i < this.form.length; i++) {
            this.$set(this.collapseStateObj, 'collapse' + i, false)
          }
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    getEnumOptions(code) {
      const dictionaryCache = this.$store.getters.dictionaryInfo
      const options = dictionaryCache[code].options
      for (let val of options) {
        const enumValue = this.changeType(dictionaryCache[code], val.value)
        val.value = enumValue
      }
      return options
    },
    collapseGroup(groupIndex) {
      this.collapseStateObj['collapse' + groupIndex] = !this.collapseStateObj['collapse' + groupIndex]
    },
    showOriginalText() {
      this.$refs.fruTableDialog.openDialog(this.settingData.resourceId)
    },
    checkIsDev() {
      let user = this.$store.getters.userInfo;
      if(user.name === "dev") {
        this.isDevRole = true
        return
      }
      const devMode = sessionStorage.getItem('devMode')
      if(devMode && devMode === 'devManager') {
        this.isDevRole = true
        return
      }
      this.isDevRole = false
    }
  },
};
</script>
<style lang="scss">
.fru-container {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  margin-left: -4px;
  margin-right: -4px;
  background: var(--dashboard-chart-bg);
  .fru-list {
    width: 100%;
    min-width: 440px;
    .divider-line {
      background: var(--basic-border-color);
      height: 1px;
    }
    .fru-group {
      display: flex;
      align-items: stretch;
      justify-content: flex-start;
      margin-top: 10px;
      margin-bottom: 10px;
      .left-collapse {
        width: 16px;
        display: flex;
        justify-content: center;
        align-items: center;
        background: var(--filter-panel-el-tree-node-bg);
        margin-top: -10px;
        margin-bottom: -10px;
        .collapse-icon {
          transform-origin: center;
          transition: transform 0.2s ease-in-out;
          font-size: 12px;
          height: 16px;
          width: 16px;
          line-height: 12px;
          padding: 2px;
          text-align: center;
          cursor: pointer;
          color: #666;
          transform: rotate(90deg);
          &.collapsed {
            transform: rotate(0deg);
          }
        }
      }
      &:last-child {
        margin-bottom: 0;
        &.collapsed {
          border-bottom: 1px solid var(--basic-border-color);
        }
      }
      &.collapsed {
        margin-top: 0px;
        margin-bottom: 0px;
      }
    }
    .right-row-section {
      flex: 1;
      overflow: hidden;
    }
    .fru-row {
      min-height: 74px;
      // max-height: 204px;
      overflow-y: overlay;
      scrollbar-gutter: stable;
      overflow-x: hidden;
      .fru-row-wrapper {
        display: flex;
        justify-content: flex-start;
        align-items: stretch;
      }
      .fru-item {
        flex: 1;
        // height: 100%;
        padding-left: 30px;
        padding-right: 3px;
        overflow-x: hidden;
        display: flex;
        justify-content: flex-start;
        align-items: flex-start;
        .fru-icon {
          width: 64px;
          height: 64px;
          margin-top: 5px;
          margin-bottom: 5px;
        }
        .fru-info {
          flex: 1;
          padding-left: 20px;
          overflow-x: hidden;
          .fru-info-item {
            color: var(--basic-font-color);
            >span {
              display: inline-block;
              height: 22px;
              font-size: 14px;
              font-weight: 500;
              line-height: 22px;
              width: 100%;
            }
            .info-text {
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            &:nth-child(n + 2) {
              margin-top: 4px;
            }
          }
        }
        &:nth-child(n + 2) {
          margin-left: 1px;
        }
      }
      .fru-item-hidden {
        flex: 1;
        height: 0px;
        padding-left: 30px;
        padding-right: 3px;
        visibility: hidden;
        margin-left: 1px;
      }
      &:nth-child(n + 2) {
        margin-top: 10px;
      }
    }
    .right-collapse-section {
      flex: 1;
      height: 40px;
      padding-left: 31px;
      font-weight: 400;
      font-size: 14px;
      line-height: 40px;
      color: var(--basic-font-color);
    }
  }
  .review-original-text {
    position: absolute;
    top: 7px;
    right: 15px;
    width: 52px;
    height: 30px;
    font-weight: 400;
    font-size: 14px;
    text-align: center;
    color: var(--basic-font-color);
    background: var(--basic-bg-color);
    line-height: 30px;
    border-radius: 4px 4px 4px 4px;
    border: 1px solid var(--basic-border-color);
    cursor: pointer;
  }
}
</style>
