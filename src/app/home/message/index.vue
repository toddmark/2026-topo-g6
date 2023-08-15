<template>
  <div class="container">
    <left-right-template :leftWidth="260">
      <div slot="leftside" class="leftsideBody">
        <div class="left-flexible-wrapper">
          <ul class="item-list">
            <li :class="type == 'alarm' ? 'li isActive' : 'li'" @click="typeClick('alarm')">告警</li>
            <li :class="type == 'notice' ? 'li isActive' : 'li'" @click="typeClick('notice')">通知</li>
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
              <hite-enum v-if="scope.column.name =='alarm_status'" :value="scope.row.content.status" enum="alarm_event_type"></hite-enum>
            </template>
          </hite-main-table>
        </section>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.left-flexible-wrapper {

  .item-list,
  .item-list li {
    outline-style: none;
    list-style: none;
  }

  .item-list {
    padding-left: 0;
    margin-top: 0;
    margin-bottom: 0;
    height: 100%;
    overflow: auto;

    li {
      font-size: 14px;
      font-weight: 400;
      color: #FFFFFF;
      cursor: pointer;
      height: 30px;
      line-height: 30px;
      padding: 0 16px;

      &.isActive {
        color: #FFF;
        background: #147BF4;
        opacity: 0.8;
      }
    }
  }
}
</style>
