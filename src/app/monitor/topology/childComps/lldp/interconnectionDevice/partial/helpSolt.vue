<template>
  <div class="help-container">
    <div class="help-item-title">互联设备</div>
    <div class="help-item-desc">
      以选中的资源为中心,展示向外互联一层的资源
    </div>
    <div class="img-container">
      <div class="list-item">
        <div class="help-item-img">
          <img src="@static/images/topo/lldp-quick-help/unknow.svg" alt="" />
        </div>
        <div class="help-item-text">发现的未入库资源,点击 ➕ 可以新增到系统中，或在列表中批量添加</div>
      </div>
      <div class="list-item">
        <div class="help-item-img">
          <img src="@static/images/topo/lldp-quick-help/add-to-topology.svg" alt="" />
        </div>
        <div class="help-item-text">
          已入库但未在当前拓扑图显示的资源,点击 ➕ 添加到拓扑图中，或在列表中批量添加
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HelpSolt'
}
</script>

<style lang="scss" scoped>
</style>
