<template>
  <div class="upload-script">
    <div class="content">
      <div class="table-container">
        <hite-static-table
          ref="table"
          :value="data.resourceList"
          :config="tableConfig"
        >
          <template v-slot:row="data">
            <span v-if="data.column.name === 'channelSuccess'">
              <template v-if="__isNotEmpty(data.row.channelSuccess)">
                <span :class="getStatusColor(data.row.channelSuccess)">{{
                  data.row.channelSuccess ? "正常" : "失败"
                }}</span>
              </template>
              <template v-else>
                <span class="column-placeholder">--</span>
              </template>
            </span>
            <span v-if="data.column.name === '_sendStatus'">
              <template v-if="__isNotEmpty(data.row._sendStatus)">
                <span :class="getStatusColor(data.row._sendStatus)">{{
                  data.row._sendStatus ? "正常" : "失败"
                }}</span>
              </template>
              <template v-else>
                <span class="column-placeholder">--</span>
              </template>
            </span>
          </template>
        </hite-static-table>
      </div>
      <div class="script-container">
        <div class="btns-wrapper">
          <hite-button @click="uploadFile">上传文件</hite-button>
          <form ref="fileform" style="display: none">
            <input
              type="file"
              accept=".cfg, .txt, .log, .config"
              ref="fileInput"
              @change="fileChange"
            />
          </form>
        </div>
        <div class="monaco-editor-wrapper">
          <MonacoEditor
            :text.sync="data.script"
            :options="{ readOnly: false }"
          ></MonacoEditor>
        </div>
      </div>
    </div>
    <div class="next-btns">
      <hite-button @click="prev">上一步</hite-button>
      <hite-button :loading="nextBtnLoading" @click="next">下一步</hite-button>
    </div>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss" scoped>
.upload-script {
  .content {
    display: flex;
    border-top: 1px solid var(--basic-border-color);
    height: 530px;
    .table-container {
      margin: 12px 16px;
      flex: 1;
    }
    .script-container {
      display: flex;
      flex-direction: column;
      padding: 12px 16px;
      border-left: 1px solid var(--basic-border-color);
      min-width: 500px;
      position: relative;
      ::v-deep {
        .monaco-editor {
          background: #f6f6f6;
        }
      }

      .monaco-editor-wrapper {
        flex: 1;
      }
    }
  }

  .next-btns {
    border-top: 1px solid var(--basic-border-color);
    padding: 3px 16px;
    display: flex;
    justify-content: flex-end;
    ::v-deep {
      .el-button {
        height: 30px;
      }
    }
  }
}
</style>
