<template>
  <div class="wlan-overview-index">
    <!-- -->
    <hite-row class="hite-row-center overview">
      <hite-col :span="12" class="mr4 w49">
        <ResourceStatistic />
      </hite-col>
      <hite-col :span="12" class="w49">
        <ApStatistic />
      </hite-col>
      <hite-col :span="24" class="placeholder h4"></hite-col>
      <hite-col :span="12" class="mr4 w49">
        <LiuliangTrend />
      </hite-col>
      <hite-col :span="12" class="w49">
        <UserConnTrend />
      </hite-col>
      <hite-col :span="24" class="placeholder h4"></hite-col>
      <hite-col :span="24">
        <WlanTopo />
      </hite-col>
    </hite-row>

  </div>
</template>

<script>
import ResourceStatistic from './comps/ResourceStatistic.vue';
import ApStatistic from './comps/ApStatistic.vue';
import LiuliangTrend from './comps/LiuliangTrend.vue';
import UserConnTrend from './comps/UserConnTrend.vue';
import WlanTopo from './comps/WlanTopo.vue';


export default {
  name: 'wlanOverviewIndex',
  components: {
    ResourceStatistic,
    ApStatistic,
    LiuliangTrend,
    UserConnTrend,
    WlanTopo,
  },
  data() {
    return {

    };
  },

  mounted() {

  },

  methods: {

  },
};
</script>
<style lang="scss">
.wlan-overview-index {
  padding: 4px;
  padding-right: 0;
  overflow: auto;

  .widget-item {
    height: 100%;
    display: flex;
    flex-direction: column;
    position: relative;

    .widget-item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 36px;
      padding: 0 18px 0 16px;
      background: var(--dashboard-widget-item-header-bg);
      border: 1px solid var(--dashboard-widget-item-border);
      border-radius: 8px 8px 0 0;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 2px;
        height: 15px;
        background: #1890FF;
      }

      .title {
        font-size: 14px;
        font-weight: 600;
        color: var(--basic-font-color);
      }

      .btn-action .btn-action-btn {
        cursor: pointer;

        &.busy {
          cursor: not-allowed;
        }

        .icon-item {
          &.busy {
            animation: wheel-rotate 2s linear infinite;
          }
        }
      }
    }

    .widget-item-header-hide {
      display: none;
      position: absolute;
      top: 4px;
      right: 4px;
      z-index: 3000;
      height: 20px;
      padding: 0 2px;
      background: var(--dashboard-widget-item-header-hide-bg);
      line-height: 20px;
      border-radius: 4px 4px 4px 4px;
      // display: flex;
      justify-content: center;
      align-items: center;

      .header-hide-btn {
        width: 20px;
        height: 100%;
        line-height: 20px;
        text-align: center;
        cursor: pointer;

        &:nth-child(n + 2) {
          margin-left: 4px;
        }

        &.busy {
          cursor: not-allowed;
        }

        .icon-item {
          &.busy {
            animation: wheel-rotate 2s linear infinite;
          }
        }
      }
    }

    .zoom {
      color: #39ADFF;
    }

    .widget-item-body {
      flex: 1;
      background: var(--basic-bg-color);
      border: 1px solid var(--dashboard-widget-item-border);
      border-top: 0 none;
      border-radius: 0 0 8px 8px;
      overflow: hidden;
      position: relative;
      min-height: 250px;

      .no-setting {
        height: 52px;
        position: absolute;
        top: 50%;
        width: 100%;
        transform: translateY(-50%);
        font-size: 16px;
        text-align: center;
        font-weight: 400;
        color: var(--basic-font-color);
      }
    }

    &.item-header-hide {
      border-radius: 8px 8px 0 0;

      .widget-item-body {
        border-radius: 8px;
        border-top: 1px solid var(--dashboard-widget-item-border);
      }

      &:hover {
        .widget-item-header-hide {
          display: flex;
        }
      }
    }
  }

  .barChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    position: relative;

    .item-selected {
      position: absolute;
      top: 0px;
      left: 0;
      width: 100%;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 8px;
      padding-bottom: 4px;
      padding-right: 8px;
      padding-left: 20px;

      .unit {
        color: var(--basic-font-color);
        font-size: 12px;
      }

      .item-wrapper {
        span {
          font-size: 14px;
          height: 24px;
          text-align: center;
          line-height: 22px;
          padding: 0 4px;
          color: var(--basic-font-color);
          border: 1px solid var(--dashboard-widget-item-border);
          cursor: pointer;

          &.active {
            position: relative;
            color: #39ADFF;
            border: 1px solid #39ADFF;
            z-index: 1;
          }
        }

        img {
          display: inline-block;
          width: 32px;
          height: 32px;
          cursor: pointer;
          position: relative;
          top: 11px;
          left: -5px;
        }
      }

    }
  }
}

.placeholder {
  width: 100%;

  &.h4 {
    height: 4px;
  }
}
</style>
<style lang="scss" scoped>
.overview {
  color: var(--basic-font-color);
}

.mr4 {
  margin-right: 4px;
}

.w49 {
  width: 49.7%;
}
</style>
