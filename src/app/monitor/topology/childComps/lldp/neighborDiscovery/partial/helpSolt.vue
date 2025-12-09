<template>
  <div class="help-container">
    <div class="help-item-title">邻居设备视图</div>
    <div class="help-item-desc">
      以当前拓扑图为基础,通过设备邻居信息表中的信息,补充显示出未入库的未知设备等信息,通过添加这些设备以补齐完整当前拓扑图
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
      <div class="list-item">
        <div class="help-item-img">
          <img src="@static/images/topo/lldp-quick-help/link-lldp.svg" alt="" />
        </div>
        <div class="help-item-text">
          LLDP条目数:设备邻居信息表中信息的数量
        </div>
      </div>
      <div class="list-item">
        <div class="help-item-img">
          <img src="@static/images/topo/lldp-quick-help/link-add.svg" alt="" />
        </div>
        <div class="help-item-text">
          待添加链路:识别到未入库的新链路,点击 ➕ 新增到系统中
        </div>
      </div>
      <div class="list-item">
        <div class="help-item-img">
          <img src="@static/images/topo/lldp-quick-help/link-refresh.svg" alt="" />
        </div>
        <div class="help-item-text">
          待变更链路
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
