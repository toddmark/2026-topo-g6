<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="560px"
    top="15vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <div class="tip-container">
        <hite-tip class="add-white-list-tip">
          <ul class="tip-ul">
            <li>将未授权IP告警的IP地址加入准入白名单</li>
            <li>
              将产生IP-MAC变更与接入端口变更告警的IP-MAC信息加入到绑定监控
            </li>
            <li>加入白名单后会自动恢复当前告警，且不会再次产生对应告警</li>
          </ul>
        </hite-tip>
      </div>
      <hite-main-table
        ref="table"
        v-model="tableConfig"
        :page="page"
        :searchBar="false"
        :immediate="false"
      >
      </hite-main-table>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">关闭</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 8px;
}

.tip-container {
  margin-bottom: 8px;
}
.tip-ul {
  margin: 0;
  padding-left: 23px;
  li {
    list-style: disc;
  }
}
</style>
