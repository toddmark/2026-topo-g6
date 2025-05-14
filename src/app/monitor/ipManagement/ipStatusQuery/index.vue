<template>
  <div class="ip-status-query-page">
    <div class="ip-status-query" v-loading="loading">
      <div
        class="monitor-params-btn"
        v-permission="['monitor:ipStatusQuery:setting']"
      >
        <i class="el-icon-setting" @click="openSetting"></i>
      </div>
      <div class="search-container">
        <div class="title">IP 状态查询</div>
        <hite-form
          class="search-form"
          ref="searchForm"
          :model="form"
          :rules="rules"
          label-width="0"
          @submit.native.prevent
        >
          <hite-row :span="24">
            <hite-col class="switch-col" :span="24">
              <hite-radio-group
                class="switch-radio-group"
                v-model="type"
                size="small"
                @change="handleTypeChange"
              >
                <hite-radio-button label="ip">IP</hite-radio-button>
                <hite-radio-button label="mac">MAC</hite-radio-button>
              </hite-radio-group>
              <hite-form-item
                v-show="type === 'ip'"
                class="ip-mac-form-item"
                prop="ip"
                key="ip"
                :show-message="false"
              >
                <div class="ip-mac-container">
                  <hite-ip-address
                    v-model="form.ip"
                    ref="ipAddress"
                    :min="minIp"
                    :max="maxIp"
                    @enter="submit"
                  ></hite-ip-address>
                  <div class="append" @click="submit">
                    <i class="el-icon-search"></i>
                  </div>
                </div>
              </hite-form-item>
              <hite-form-item
                v-show="type === 'mac'"
                class="ip-mac-form-item"
                prop="mac"
                key="mac"
                :show-message="false"
              >
                <div class="ip-mac-container">
                  <hite-mac-address
                    v-model="form.mac"
                    ref="macAddress"
                    :min="minMac"
                    :max="maxMac"
                    @enter="submit"
                  ></hite-mac-address>
                  <div class="append" @click="submit">
                    <i class="el-icon-search"></i>
                  </div>
                </div>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div class="result-container">
        <monitor-status-table
          v-if="isShowStatusTable"
          ref="statusTable"
          :ip="form.ip"
          :mac="form.mac"
          :queryBy="queryBy"
          :orders="orders"
          hidden-on-empty
          @loading-change="loadingChange"
        />
      </div>
      <monitor-params-dialog
        v-if="setting.visible"
        :visible="setting.visible"
        @close="closeSetting"
      />
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.ip-status-query-page {
  overflow: auto;
  height: 100%;
}

.ip-status-query {
  position: relative;
  top: 8.5%;
  width: 70%;
  min-width: 840px;
  margin: 0 auto;
  font-size: 14px;
  color: var(--basic-font-color);
  padding-bottom: 30px;
  .search-container {
    background: var(--left-menu-bg);
    border: 1px solid var(--basic-border-color);
    border-radius: 4px;
    padding-bottom: 24px;
    .title {
      font-size: 24px;
      text-align: center;
      font-weight: 600;
      line-height: 32px;
      margin-top: 24px;
    }
    .search-form {
      width: 70%;
      min-width: 292px;
      max-width: 395px;
      margin: 24px auto 0;
      .switch-col {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .switch-radio-group {
          margin-right: 8px;
          ::v-deep {
            .el-radio-button--mini .el-radio-button__inner {
              min-width: 48px;
            }
          }
        }
      }
      .ip-mac-form-item {
        flex: 1;
        padding-right: 0 !important;
        margin-bottom: 0;
        .hite-ip-address__input {
          overflow: hidden;
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
        .hite-mac-address__input {
          overflow: hidden;
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
        .ip-mac-container {
          display: flex;
          .append {
            background: var(--basic-bg-color);
            border: 1px solid var(--basic-border-color);
            border-left: none;
            color: #909399;
            vertical-align: middle;
            display: table-cell;
            position: relative;
            border-radius: 0 4px 4px 0;
            white-space: nowrap;
            width: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            .el-icon-search {
              color: var(--el-tree-node__content-active-color);
              font-size: 14px;
            }
          }
        }
      }
    }
  }
  .monitor-params-btn {
    position: absolute;
    right: 11px;
    top: 11px;
    .el-icon-setting {
      color: #39adff;
      cursor: pointer;
      font-size: 16px;
    }
  }
  .result-container {
    margin-top: 10px;

    ::v-deep {
      .main-table-container {
        border: none;
        .pagination {
          border: 1px solid var(--basic-border-color);
          border-top: none;
        }
      }
    }
  }
}
</style>
