<template>
  <div class="container ipManagement-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryIpList">
          <template v-slot:row="data">
            <div
              :class="data.row.portStatus === '1'? 'green-column': 'gray-column'"
              v-if="data.column.name =='portStatus'"
            >
              <hite-enum
                :value="data.row.portStatus"
                enum="port_connect_status"
              ></hite-enum>
            </div>
            <template v-if="data.column.name =='connectedTo.portStatus'">
              <div
                :class="data.row.connectedTo.portStatus === '1'? 'green-column': 'gray-column'"
                v-if="data.row.connectedTo != null"
              >
                <hite-enum
                  :value="data.row.connectedTo.portStatus"
                  enum="port_connect_status"
                ></hite-enum>
              </div>
            </template>
            <template v-if="data.column.name =='connectedTo.resourceId'">
              <a 
                @click="$router.push({name: 'metricsDetail', query:{ selectClass: config.resourceClass } , params:{id: data.row.indicator.id}})" 
                style="color:#18AFFF"
                v-if="data.row.connectedTo != null"
                >
                {{ data.row.connectedTo.resourceName + '(' + data.row.connectedTo.ip + ')'}}
              </a>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .ipManagement-container {
    
  }
</style>