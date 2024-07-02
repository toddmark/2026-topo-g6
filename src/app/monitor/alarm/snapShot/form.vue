<template>
  <div class="container snap-shot-form-container">
    <main class="content">
      <hite-form
        :model="formData"
        label-position="right"
        label-width="150px"
        ref="form"
        class="content-form"
      >
        <hite-row v-if="formData.length > 0">
          <hite-col :span="12" v-for="item in formData" :key="item.name">
            <hite-form-item :label="item.label">
              <hite-input
                v-model="item.value"
                :readonly="true"
              ></hite-input>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
    </main>
  </div>
</template>
<script>
   export default {
    name: 'tableChart',
    components: {
    },
    props: {
      data: {
        type: Object
      },
    },
    data() {
      return {
        formData: []
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaintTable()
      },
      repaintTable() {
        this.formData = this.data.items.map(item => {
          let label = item.label
          let val = ''
          if(this.data.indicatorDataList != null && this.data.indicatorDataList.length > 0) {
            const vs = this.data.indicatorDataList[0]
            val = vs[item.name]
            if(val != null && val !=='' && item.dataType === 'enum') {
              val = this.getEnumLabel(val, item.dict)
            } else if(val == null || val ==='') {
              val = '--'
            } else {
              if(item.unit) {
                val = this.__indicatoItemFormatUnitNumber({indicatorName: this.data.name, itemName: item.name, value: val, unit: item.unit})
              }
            }
          } else {
            val = '--'
          }
          return {
            name: item.name,
            label: label,
            value: val
          }
        })
      },
      getEnumLabel(val, key) {
        if(key == null || key == '') {
          return val
        } else if(this.$store.getters.dictionaryInfo[key].options.find(v => v.value == val) != null) {
          return this.$store.getters.dictionaryInfo[key].options.find(v => v.value == val).label
        }
        return val
      }
    },
  }
</script>
<style lang="scss" scoped>
  .snap-shot-form-container {
    width: 100%;
    height: 100%;
    max-height: 600px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    display: flex;
    flex-direction: column;
    .content {
      padding: 10px 8px 5px;
      .table {
        width: 100%;
        border-bottom: solid 1px var(--el-collapse-item-border-color);
        border-collapse:collapse;
        table-layout: fixed;
        .table-body {
          width: 100%;
          .tr {
            >th, >td {
              padding-top: 0;
              padding-bottom: 0;
              padding-left: 12px;
              padding-right: 12px;
              font-size: 14px;
              font-weight: 400;
              height: 36px;
              line-height: 36px;
              color: var(--basic-font-color);
              vertical-align: middle;
              border: solid 1px var(--el-collapse-item-border-color);
            }
            th {
              width: 130px;
              font-weight: 600;
              text-align: left;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              background: var(--el-collapse-item__header-bg);
              &:first-of-type {
                border-left: 0 none;
              }
            }
            td {
              text-align: left;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
              background: var(--basic-bg-color);
              &:last-of-type {
                border-right: 0 none;
              }
            }
            &:first-of-type {
              >th, >td {
                border-top: 0 none;
              }
            }
          }
        }
      }
    }
  }
</style>
