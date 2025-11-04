<template>
  <div class="container trap-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableTab" v-if="showTable" :page="page" @load="queryTrapList">
          <template #headers>
            <!-- <hite-button @click="settingTrap">设置</hite-button> -->
            <hite-button key="del" @click="batchDelTrap" permission="monitor:trap:del">删除</hite-button>
            <hite-button key="download" @click="openSltTbDlg">归档下载</hite-button>
          </template>
          <template v-slot:row="data">
            <template v-if="data.column.name =='manageIp'">
              <a
                @click="toResourceView(data.row)"
                style="color:#18AFFF">
                {{ data.row.manageIp}}
              </a>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="设置" :visible.sync="dialogSettingTrapVisible" width="400px" @close="closeSettingTrapDialog">
      <div class="dialog-wrapper" v-loading="settingTrapFormLoading">
        <hite-form :model="settingTrapForm" :rules="settingTrapRules" label-position="left" label-width="80px"
          ref="settingTrapForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="保存时间" prop="trap_validity">
              <hite-select v-model="settingTrapForm.trap_validity" enum="monitor_trap_validity"></hite-select>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSettingTrapDialog">取消</hite-button>
        <hite-button @click="confirmSettingTrap">保存</hite-button>
      </div>
    </hite-dialog>

    <hite-select-table-dialog
      v-if="sltTbDlgCfg.visible"
      :visible="sltTbDlgCfg.visible"
      :loading="sltTbDlgCfg.loading"
      :title="sltTbDlgCfg.title"
      :width="sltTbDlgCfg.width"
      :tableConfig="sltTbDlgCfg.tableConfig"
      :page="sltTbDlgCfg.page"
      :tableOptions="sltTbDlgCfg.tableOptions"
      cfmText="下载"
      @confirm="confirmSltTbDlg"
      @close="closeSltTbDlg"
    />
    <!-- <hite-beeper type="websocket" topics="monitor_trap_change" @beep="refreshData"></hite-beeper> -->
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .trap-container {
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
