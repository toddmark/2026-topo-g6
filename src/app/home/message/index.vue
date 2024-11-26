<template>
  <div class="container">
    <left-right-template :leftWidth="260">
      <div slot="leftside" class="leftsideBody">
        <div class="left-flexible-wrapper">
          <ul class="hite-ul">
            <hite-tree :data="treeData" highlight-current node-key="id" :expand-on-click-node="false" default-expand-all
              :render-content="renderContent" @node-click="handleNodeClick" ref="tree"></hite-tree>
          </ul>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody">
        <section class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" v-loading="ifPageLoading" :page="page" @load="loadPage" :immediate="false">
            <template #headers>
              <hite-button v-if="ifShowReadBtn" key="haveRead" @click="batchRead">已读</hite-button>
              <hite-button key="delete" @click="batchDel">删除</hite-button>
              <hite-button v-if="ifShowReadBtn" key="allRead" @click="readAll">全部已读</hite-button>
            </template>
            <template v-slot:row="scope">
              <template v-if="scope.column.name == 'title'">
                <template v-if="ifSelectReport">
                  <hite-tooltip :content="scope.row.title" effect="dark" placement="top">
                    <span style="display: inline-block; width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;">
                      <hite-placeholder
                        :value="scope.row.title"
                        use-default-slot
                      >
                        <a v-if="scope.row.content.executeOriginalStatus == '2'" @click="clickReportTitle(scope.row)" style="color:#18AFFF">{{ scope.row.title }}</a>
                        <span v-else>{{ scope.row.title }}</span>
                      </hite-placeholder>
                    </span>
                  </hite-tooltip>
                </template>
                <template v-else>
                  <hite-tooltip :content="scope.row.title" effect="dark" placement="top">
                    <span style="display: inline-block; width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;">
                      <hite-placeholder
                        :value="scope.row.title"
                        use-default-slot
                      >
                        <a style="color:#18AFFF" @click="readAndGoDetail(scope.row)">{{ scope.row.title }}</a>
                      </hite-placeholder>
                    </span>
                  </hite-tooltip>
                </template>
              </template>
              <template v-if="scope.column.name == 'content.resourceLabel'">
                <template v-if="ifSelectConfig">
                  <hite-tooltip
                    :content="scope.row.content.resourceLabel"
                    effect="dark"
                    placement="top"
                  >
                    <span
                      style="
                        display: inline-block;
                        width: 100%;
                        overflow: hidden;
                        white-space: nowrap;
                        text-overflow: ellipsis;
                      "
                    >
                      <a
                        v-if="__isNotEmpty(scope.row.content.resourceLabel)"
                        @click="clickResourceLabel(scope.row)"
                        style="color: #18afff"
                        >{{ scope.row.content.resourceLabel }}</a
                      >
                      <span v-else style="color: var(--basic-font-color)"
                        >--</span
                      >
                    </span>
                  </hite-tooltip>
                </template>
              </template>
              <hite-enum v-if="scope.column.name =='status'" :value="scope.row.status" enum="message_status" :style="'color: ' + getStatusColor(scope.row.status)"></hite-enum>
            </template>
          </hite-main-table>
        </section>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" :topics="'notice_message_' + $store.getters.userInfo.id" @beep="refreshData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
::v-deep {
  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    overflow: hidden;

    .label-icon {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
}
</style>
