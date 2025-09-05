<template>
  <div class="container ntp-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button
          v-permission="['system:ntpSetting:update']"
          :loading="saving"
          :disabled="!unsave"
          @click="save"
          >保存</hite-button
        >
      </div>
      <section class="main-content">
        <hite-form
          class="content-form"
          ref="form"
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="110px"
        >
          <current-clock :time="systemTime" />
          <div class="main">
            <hite-common-card title="网管时间同步">
              <div class="card-content">
                <hite-tip>
                  提示：开启时钟同步，网管将通过NTP服务地址、同步周期，自动校准服务器时间。
                </hite-tip>
                <hite-row class="form-row">
                  <hite-col :span="24">
                    <hite-form-item
                      label="时钟同步"
                      prop="openSync"
                      key="openSync"
                    >
                      <hite-checkbox
                        class="auto-sync-checkbox"
                        v-model="form.openSync"
                      ></hite-checkbox>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="24">
                    <hite-form-item
                      label="NTP服务地址"
                      prop="ntpServerAddr"
                      key="ntpServerAddr"
                    >
                      <div class="clock-address-wrapper">
                        <hite-ip-address
                          v-model="form.ntpServerAddr"
                        ></hite-ip-address>
                        <hite-tooltip
                          effect="dark"
                          placement="top-start"
                          content="同步时间"
                        >
                          <div
                            class="icon-wrapper"
                            v-loading="synchronizing"
                            @click="syncNtp"
                          >
                            <i class="iconfont">&#xe680;</i>
                          </div>
                        </hite-tooltip>
                      </div>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="24">
                    <hite-form-item
                      label="同步周期(分)"
                      prop="ntpSyncInterval"
                      key="ntpSyncInterval"
                    >
                      <div class="clock-input-wrapper">
                        <hite-input-number
                          v-model="form.ntpSyncInterval"
                          placeholder="请输入"
                          :precision="0"
                          :min="1"
                          :max="10000"
                          :controls="false"
                        ></hite-input-number>
                      </div>
                    </hite-form-item>
                  </hite-col>

                  <hite-col :span="24">
                    <hite-form-item label="上次同步时间">
                      <hite-input
                        :value="
                          __formatTime(form.lastSyncTime, 'YYYY-MM-DD HH:mm:ss')
                        "
                        placeholder=""
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </div>
            </hite-common-card>
            <hite-common-card title="网管NTP服务">
              <div class="card-content">
                <hite-tip>
                  提示：网管可对外提供的NTP服务，客户端可通过以下的地址访问网管的NTP服务，进行时间校准。
                </hite-tip>
                <hite-row class="form-row">
                  <hite-col :span="24">
                    <hite-form-item
                      label="服务器地址"
                      prop="ntpServerList"
                      key="ntpServerList"
                      label-width="78px"
                    >
                      <hite-static-table
                        :config="tableConfig"
                        :value="ntpServers"
                      ></hite-static-table>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </div>
            </hite-common-card>
          </div>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.main {
  margin-top: 5px;
  display: flex;
  ::v-deep {
    .hite-common-card {
      flex: 1;
    }
    .hite-common-card + .hite-common-card {
      margin-left: 5px;
    }
  }
  .card-content {
    padding: 16px 66px 11px;
    .form-row {
      margin-top: 5px;
    }
  }
}

.clock-input-wrapper {
  display: flex;
  ::v-deep {
    .el-input-number {
      flex: 1;
    }
  }
}

.clock-address-wrapper {
  display: flex;
  ::v-deep {
    .hite-ip-address__input {
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
      flex: 1;
    }
  }
  .icon-wrapper {
    border: 1px solid var(--basic-border-color);
    border-left: none;
    border-top-right-radius: 4px;
    border-bottom-right-radius: 4px;
    padding-left: 8px;
    padding-right: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    overflow: hidden;
    .iconfont {
      width: 16px;
      height: 16px;
      line-height: normal;
      display: flex;
      align-items: center;
      color: #39adff;
    }
    ::v-deep {
      .el-loading-spinner {
        margin-top: -11px;
        .circular {
          width: 16px;
          height: 16px;
        }
      }
    }
  }
}

.auto-sync-checkbox {
  line-height: 32px;
}

::v-deep {
  .hite-form .el-form-item {
    padding-right: 0 !important;
  }
  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .headerCellClassName
    .cell {
    height: 40px;
    line-height: 40px;
  }
}
</style>
