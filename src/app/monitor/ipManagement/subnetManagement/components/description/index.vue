<template>
  <div class="description-wrapper">
    <div class="description-container">
      <div class="tips-container">
        <scan-tip :node="node" />
      </div>
      <div>
        <div
          v-for="item in list"
          :key="item.title"
          class="description-item"
          :class="item.className"
        >
          <div class="icon"></div>
          <div class="title">{{ item.title }}</div>
          <div class="description">{{ item.description }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.description-wrapper {
  margin-left: 24px;
  margin-bottom: 16px;
}
.description-container {
  padding: 8px;
  background: var(--ip-address-status-bg-color);
}
.tips-container {
  overflow: hidden;
}
.description-item {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: var(--basic-font-color);
  line-height: 22px;
  .icon {
    width: 16px;
    height: 16px;
    background: var(--ip-unused-url) no-repeat;
    background-size: cover;
    margin-right: 8px;
  }
}

.description-item.online {
  .icon {
    background: var(--ip-online-footer-url) no-repeat;
  }
}

.description-item.offline {
  .icon {
    background: var(--ip-offline-footer-url) no-repeat;
  }
}

.description-item.unknown {
  .icon {
    background: var(--ip-unknown-footer-url) no-repeat;
  }
}

.description-item.used {
  .icon {
    background: var(--ip-used-footer-url) no-repeat;
  }
}

.description-item.whitelisted {
  .icon {
    background: var(--ip-whitelisted-footer-url) no-repeat;
  }
}
</style>
