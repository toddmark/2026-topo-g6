<template>
  <div class="container">
    <left-right-template :leftWidth="260">
      <div slot="leftside" class="leftsideBody">
        <div class="left-flexible-wrapper">
          <ul class="hite-ul">
            <li :class="type == '1' ? 'usual-li active' : 'usual-li'" @click="typeClick('1')">告警</li>
            <!-- <li :class="type == '2' ? 'usual-li active' : 'usual-li'" @click="typeClick('2')">通知</li> -->
          </ul>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody">
        <section class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="alarmConfig" :page="page" @load="loadPage">
            <template #headers>
              <hite-button type="primary" @click="readAll">全部已读</hite-button>
              <hite-button type="primary" @click="batchDel">删除</hite-button>
            </template>
            <template v-slot:row="scope">
              <a @click="readAndGoDetail(scope.row)" style="color:#18AFFF" v-if="scope.column.name == 'title'">{{ scope.row.title }}</a>
              <hite-enum v-if="scope.column.name =='alarm_status'" :value="scope.row.content.status" enum="alarm_event_type"></hite-enum>
              <hite-enum v-if="scope.column.name =='status'" :value="scope.row.status" enum="message_status" :style="'color: ' + getStatusColor(scope.row.status)"></hite-enum>
            </template>
          </hite-main-table>
        </section>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js">
</script>
