<template>
    <hite-dialog :visible.sync="config.visible" :title="config.tool.label" width="1000px" top="20vh">
        <div style="height: 10px"></div>
        <div>
            <component :is="componentName" :ref="config.tool.name" :params="config.params" :messages="config.messages"
                :started="started" :props="config.props"></component>
        </div>
        <span slot="footer" class="dialog-footer">
            <el-button type="primary" @click="closeTool">关闭</el-button>
            <el-button type="primary" :loading="started" @click="executeTool">执行</el-button>
        </span>
    </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>