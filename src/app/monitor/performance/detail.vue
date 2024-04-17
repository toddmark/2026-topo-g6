<template>
  <div class="container performance-detail" :id="'performance-detail' + id" v-if="object != null">
    <section class="main-content">
      <form-body v-model="object" :form="form" :mode="mode" ref="form"></form-body>
    </section>
  </div>
</template>

<script src="./detail.js"></script>

<style lang="scss" scoped>
  .performance-detail {
    overflow: auto;
    background: var(--dashboard-bg);
    .main-content {
      height: 100%;
      ::v-deep .header-center {
        height: 100%;
      }
    }
    ::v-deep {
      >.full-screen.widget-item {
        width: 100%;
        height: 100%;
        position: absolute;
        left: 0;
        top: 0;
        z-index: 999;
      }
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
          z-index: 99;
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
      .no-config {
        margin: 0;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        span {
          display: inline-block;
          height: 50px;
          line-height: 50px;
          font-size: 16px;
          text-align: center;
          font-weight: 400;
          color: var(--basic-font-color);
        }
      }
      .widgetChart-container {
        margin: 0 auto;
      }
      .el-tabs.header-center {
        .el-tabs__header.is-top {
          margin-bottom: 0;
        }
        .el-tabs__content {
          .el-form {
            .el-form-item {
              margin-bottom: 0;
              .el-form-item__content {
                margin-left: 0 !important;
              }
            }
          }
        }
      }
    }
    @keyframes wheel-rotate {
      from {
        transform: rotate(0);
      }
      to {
        transform: rotate(360deg);
      }

    }
  }
</style>
