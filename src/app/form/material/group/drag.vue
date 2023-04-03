<template>
    <el-collapse v-model="defaultExpand">
        <div>
            <el-row>
                <el-col :span="24" :offset="0">
                    <el-collapse-item :title="element.properties.title" :name="defaultExpand">
                        <draggable v-model="element.children" v-bind="designerOptions" @choose="onChoose">
                            <transition-group type="transition" :name="'flip-list'" tag="div" style="min-height: 50px;">
                                <el-col v-for="(child, index) in element.children"
                                    :key="child.name" :span="child.width">
                                    <drag-pad v-model="value" :element="child" @select="onSelect" @delete="()=> {onDelete(index);}">
                                    </drag-pad>
                                </el-col>
                            </transition-group>
                        </draggable>
                    </el-collapse-item>
                </el-col>
            </el-row>
        </div>
    </el-collapse>
</template>

<script>
import draggable from "vuedraggable";
import dragPad from "@/app/form/pad/drag.vue";
import mixins from "../dragMixins.js";

export default {
  mixins: [mixins],
    components: {
        dragPad,
        draggable
    },
    props: {
        value:{},
        element: {
            required: false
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
        onDelete(index){
            this.element.children.splice(index, 1);
        }
    },
    computed: {
        designerOptions() {
            return {
                animation: 0,
                ghostClass: "ghost",
                group: {
                    name: "designer",
                    put: ["warehouse", "designer"]
                }
            };
        }
    }
}
</script>