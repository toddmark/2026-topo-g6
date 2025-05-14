<template>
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
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.description-container {
  margin-left: 24px;
  margin-bottom: 16px;
  padding: 8px;
  background: var(--ip-address-status-bg-color);
  width: 1250px;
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
    height: 10px;
    background: var(--ip-unused-url) no-repeat;
    background-size: cover;
    margin-right: 6px;
  }
}

.description-item.online {
  .icon {
    background: url(/static/images/ip/ip-description-online.svg) no-repeat;
  }
}

.description-item.offline {
  .icon {
    background: url(/static/images/ip/ip-description-offline.svg) no-repeat;
  }
}

.description-item.unknown {
  .icon {
    background: url(/static/images/ip/ip-description-unknown.svg) no-repeat;
  }
}

.description-item.used {
  .icon {
    background: url(/static/images/ip/ip-description-used.svg) no-repeat;
  }
}

.description-item.unused {
  .icon {
    background: url(/static/images/ip/ip-description-unused.svg) no-repeat;
  }
}
</style>
