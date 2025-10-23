<template>
  <div>
    <!-- -->
    <div class="widget-item">
      <div class="widget-item-header">
        <div class="title">WLAN概览</div>
      </div>
      <div class="widget-item-body">
        <div class="line">
          <div class="item-container">
            <div class="img">
              <img src="@static/images/wlan/ac.svg" alt="">
            </div>
            <div class="item">
              <div class="label">AC</div>
              <div class="data">
                <span class="data-attr">在线&emsp;<span class="green">{{ form.acOnlineNum }}</span></span>
                <span class="data-attr">离线&emsp;<span class="red">{{ form.acOfflineNum }}</span></span>
                <span class="data-attr">其他&emsp;<span>{{ form.acOtherNum }}</span></span>
              </div>
            </div>
          </div>

          <!-- ap -->
          <div class="item-container">
            <div class="img">
              <img src="@static/images/wlan/ap.svg" alt="">
            </div>
            <div class="item">
              <div class="label">AP</div>
              <div class="data">
                <span class="data-attr">在线&emsp;<span class="green">{{ form.apOnlineNum }}</span></span>
                <span class="data-attr">离线&emsp;<span class="red">{{ form.apOfflineNum }}</span></span>
                <span class="data-attr">其他&emsp;<span>{{ form.apOtherNum }}</span></span>
              </div>
            </div>
          </div>
        </div>

        <div class="line">
          <!-- liuliang -->
          <div class="item-container">
            <div class="img">
              <img src="@static/images/wlan/liuliang.svg" alt="">
            </div>
            <div class="item">
              <div class="label">流量</div>
              <div class="data">
                <span class="data-attr">{{ form.dataTransferRate }}kbps</span>
              </div>
            </div>
          </div>

          <!-- currUser -->
          <div class="item-container">
            <div class="img">
              <img src="@static/images/wlan/currUser.svg" alt="">
            </div>
            <div class="item">
              <div class="label">当前用户</div>
              <div class="data">
                <span class="data-attr">{{ form.currentUserNum }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import wlanService from '@/api/monitor/wlanService';

export default {
  name: 'HportalResourceStatistic',

  data() {
    return {
      form: {
        acOfflineNum: 0,
        acOnlineNum: 0,
        acOtherNum: 1,
        apOfflineNum: 0,
        apOnlineNum: 0,
        apOtherNum: 0,
        currentUserNum: 0,
        dataTransferRate: 0
      }
    };
  },

  mounted() {
    this.init();
  },

  methods: {
    init() {
      wlanService.wlanOverview().then(res => {
        if (res.status === 200) {
          this.form = res.data;
        }
      });
    }
  },
};
</script>

<style lang="scss" scoped>
.widget-item-body {
  padding: 25px;
  padding-bottom: 0;
  overflow: auto !important;
}

.line {
  display: flex;
  width: fit-content;

  &:first-child {
    border-bottom: 1px solid #D9D9D9;
    margin-bottom: 25px;
  }


  .item-container {
    display: flex;
    padding-bottom: 25px;

    &:first-child {
      margin-right: 50px;
    }
  }

  .img {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    overflow: hidden;
  }

  .item {
    font-size: 14px;
    margin-left: 6px;

    .label {
      margin-top: 12px;
      margin-bottom: 12px;
      font-weight: bold;
      color: var(--basic-font-color);
    }

    .data {
      min-width: 220px;

      .data-attr {
        margin-right: 15px;
      }

      .green {
        color: #52BC47;
      }

      .red {
        color: #F84040;
      }
    }
  }
}
</style>
