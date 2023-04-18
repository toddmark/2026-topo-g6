<template>
    <el-collapse v-model="defaultExpand" style="padding-right: 15px">
        <el-collapse-item :title="element.label" :name="defaultExpand">
            <draggable v-model="element.children" v-bind="designerOptions" @choose="onChoose">
                <transition-group type="transition" :name="'flip-list'" tag="div" style="min-height: 50px;">
                    <el-col v-for="(child, index) in element.children" :key="child.name">
                        <drag-pad v-model="value" :element="child" :form="form"  @select="onSelect" @delete="()=> {onDelete(index);}">
                        </drag-pad>
                    </el-col>
                </transition-group>
            </draggable>
        </el-collapse-item>
    </el-collapse>
</template>

<script>
import draggable from "vuedraggable";
import dragPad from "@/app/form/pad/drag.vue";
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";

export default {
    mixins: [mixins, dragMixins],
    components: {
        dragPad,
        draggable
    },
    props: {
        value: {},
        element: {
            required: false
        },
        form: {
            required: false,
        },
    },
    data() {
        return {
            defaultExpand: "expand"
        };
    },
    watch: {
    },
    methods: {
        onDelete(index) {
            this.element.children.splice(index, 1);
        }
    },
    computed: {
    }
}
</script>