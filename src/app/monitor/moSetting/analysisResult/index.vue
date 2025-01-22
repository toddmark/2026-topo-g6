<template>
  <div class="container analysisResult-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" :config="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button permission="monitor:faReport:del" @click="batchDelAnalysisResult">删除</hite-button>
          </template>
          <template v-slot:row="data">
            <hite-enum
              v-if="data.column.name =='state'"
              :class="getExecStatusColor(data.row.state)"
              :value="data.row.state"
              enum="fa_report_state"
            ></hite-enum>
            <template v-if="data.column.name == 'label'">
              <!-- <hite-cell-tooltip
                :value="data.row.label"
                :is-link="data.row.state == 'SUCCESS'"
                @click="$toPage({name: 'analysisResultDetail', params:{id: data.row.id}})"
              /> -->
              <a @click="$toPage({name: 'analysisResultDetail', params:{id: data.row.id}})" style="color:#18AFFF">{{ scope.row.label }}</a>
            </template>
            <template v-if="data.column.name == 'sourceLabel'">
              <!-- <hite-cell-tooltip
                :value="data.row.sourceLabel"
                @click="$toPage({name: 'alarmDetail', params:{id: data.row.sourceId}})"
              /> -->
              <a @click="$toPage({name: 'alarmDetail', params:{id: data.row.sourceId}})" style="color:#18AFFF">{{ scope.row.sourceLabel }}</a>
            </template>
            <span v-if="data.column.name == 'costTime'">{{ data.row.costTime != null && data.row.costTime !== ''? __formatDiff(data.row.costTime): '' }}</span>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .analysisResult-container {
    .leftsideBody {
      .tree-wrapper {
        flex: 1;
        overflow: auto;

        .filter-tree {
          background-color: transparent;
        }
      }
    }
  }
</style>
