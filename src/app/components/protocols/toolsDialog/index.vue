<template>
    <hite-dialog :visible.sync="config.visible" :title="config.tool.label" width="1000px" top="20vh">
        <div style="height: 10px"></div>
        <div>
            <ping-tool :ref="config.tool.name" v-if="config.tool.name == 'ping'" :params="config.params" :messages="config.messages"
                :started="started"></ping-tool>
            <snmp-tool :ref="config.tool.name" v-else-if="config.tool.name == 'snmp'" :params="config.params" :messages="config.messages"
                :started="started"></snmp-tool>
        </div>
        <span slot="footer" class="dialog-footer">
            <el-button type="primary" @click="closeTool">关闭</el-button>
            <el-button type="primary" :loading="started" @click="executeTool">执行</el-button>
        </span>
    </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>