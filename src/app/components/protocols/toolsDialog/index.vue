<template>
    <hite-dialog :visible.sync="config.visible" :title="config.tool.label" width="1000px" top="20vh">
        <div style="height: 10px"></div>
        <div>
            <ping-tool ref="ping" v-if="config.tool.name == 'ping'" :params="config.params" :messages="config.messages"
                :started="config.started"></ping-tool>
            <snmp-tool ref="snmp" v-else-if="config.tool.name == 'snmp'" :params="config.params" :messages="config.messages"
                :started="config.started"></snmp-tool>
        </div>
        <span slot="footer" class="dialog-footer">
            <el-button type="primary" @click="closeTool">关闭</el-button>
            <el-button type="primary" :loading="config.started" @click="executeTool">执行</el-button>
        </span>
    </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>