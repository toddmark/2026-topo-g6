<template>
<div id="tags-view-container" class="tags-view-container">
    <hite-scroll-pane ref="scrollPane" class="tags-view-wrapper">
        <vuedraggable class="wrapper" v-model="$store.state.tagsView.visitedViews">
            <!-- <transition-group> -->
            <router-link v-for="(tag, index) in visitedViews" ref="tag" :class="isActive(tag.path) ? 'active' : ''" :to="{ path: tag.path, query: querys(tag), fullPath: tag.fullPath }" 
                :key="tag.fullPath" tag="span" class="tags-view-item " @click.middle.native="close(tag)" @contextmenu.prevent.native="openMenu(tag, $event)">
                <div style="display:flex;justify-content: center;align-items: center;">
                    <span class="el-icon-refresh menuText" :class="routateActiveClass ? 'routateActive' : ''" v-if="isActive(tag.path)" @click="refresh(tag)"></span>
                    <span class="el-icon-full-screen menuText" v-if="isActive(tag.path)" @click="fullScreen(tag, index)"></span>
                    <span class="menuText pull-left">{{tag.title}}</span>
                    <span class="el-icon-close menuText" @click.prevent.stop="close(tag)" />
                </div>
            </router-link>
            <!-- </transition-group> -->
        </vuedraggable>
    </hite-scroll-pane>
    <ul v-if="visible" :style="{ left: left + 'px', top: top + 'px' }" class="contextmenu">
        <li @click="close(selectedTag)">{{ $t("tagsView.close") }}</li>
        <li @click="closeOthers(selectedTag)">{{ $t("tagsView.closeOthers") }}</li>
        <li @click="closeAll">{{ $t("tagsView.closeAll") }}</li>
    </ul>
</div>
</template>

<script>
// import ScrollPane from "@/components/element-admin/ScrollPane";
import vuedraggable from "vuedraggable";

export default {
    components: {
        // ScrollPane,
        vuedraggable
    },
    data() {
        return {
            visible: false,
            top: 0,
            left: 0,
            selectedTag: {},
            visitedViewsIndex: null,
            routateActiveClass: false,
            tagWidth: $(".tags-view-wrapper").width(),
            num: 0,
            timer: null,
        };
    },
    computed: {
        visitedViews() {
            return this.$store.state.tagsView.visitedViews;
        },
        routes() {
            return this.$store.state.permission.routes;
        },
        querys() {
            return (tag) => {
                const q = JSON.parse(JSON.stringify(tag.query));
                return {
                    ...q,
                    _refresh: "false"
                };
            };
        },
    },
    watch: {
        // "$store.state.user.isRefresh"(v) {
        //     if (!this.visitedViews || !this.visitedViews.length) {
        //         location.reload();
        //         this.$store.commit("setRefresh", false);
        //         return;
        //     }
        //     this.visitedViews.forEach((tag, index) => {
        //         if (
        //             this.isActive(tag.path) &&
        //             !tag.title.includes("新增") &&
        //             !tag.title.includes("编辑")
        //         ) {
        //             this.$nextTick(() => {
        //                 console.log(123456);
        //                 this.refresh(tag, index);
        //                 this.$store.commit("setRefresh", false);
        //             });
        //         }
        //     });
        // },
        tagWidth(val) {
            console.log(val);
        },
        $route(val) {
            this.addViewTags();
            this.moveToCurrentTag();
            this.$store.state.menus.childrenMenus = this.$store.state.menus.categories[
                val.matched[0].name
            ];
            localStorage.setItem("activeIndex", val.matched[0].name);

            if (document.getElementsByClassName("transitionTabs").length == 0) {
                document.getElementById("app").classList.add("transitionTabs");
            } else if (document.getElementsByClassName("transitionTabs").length == 1) {
                document.getElementById("app").classList.remove("transitionTabs");
                // document.getElementById("app").classList.add("transitionTabs2");
                document.getElementById("app").classList.add("transitionTabs");
            }
        },
        // visitedViews(val) {
        //     this.$store.state.tagsView.visitedViews.map((res) => {
        //         res.params["isTab"] = true;
        //     });
        // },
        visible(value) {
            if (value) {
                document.body.addEventListener("click", this.closeMenu);
            } else {
                document.body.removeEventListener("click", this.closeMenu);
            }
        },
    },
    mounted() {
        this.addViewTags();
        this.$dragging.$on("dragged", ({
            value
        }) => {
            console.log(value.item);
            console.log(value.list);
            console.log(value.otherData);
        });
        this.$dragging.$on("dragend", () => {});
    },
    methods: {
        isActive(path) {
            return path === this.$route.path;
        },
        addViewTags() {
            if (this.$route.query.isNext) {
                console.log(this.visitedViews, 'visitedViews')
                const arr = this.visitedViews.filter(x => x.name === this.$route.name)
                if (arr[0]) {
                    this.$store.dispatch("delView", arr[0])
                }
            }
            let {
                name,
                fullPath
            } = this.$route;
            // let index = Number(localStorage.getItem("visitedViewsIndex"));
            let params = {
                ...this.$route,
                meta: {
                    title: this.$route.params.tabTitle || this.$route.meta.title,
                    index: this.visitedViewsIndex,
                },
            };
            let flag = false;
            this.$store.state.tagsView.visitedViews.map((x) => {
                if (x.fullPath === fullPath) {
                    flag = true;
                }
            });

            // console.log(params)
            if (name && !flag) {
                this.$store.dispatch("addView", params);
                this.visitedViewsIndex = null;
                // localStorage.removeItem("visitedViewsIndex");
            }
            return false;
        },
        moveToCurrentTag() {
            const tags = this.$refs.tag || [];
            this.$nextTick(() => {
                for (const tag of tags) {
                    if (tag.to.path === this.$route.path) {
                        this.$refs.scrollPane.moveToTarget(tag);
                        tag.to.path !== this.$route.path &&
                            this.$store.dispatch("updateVisitedView", this.$route);
                        break;
                    }
                }
            });
        },
        refresh(view) {
            let to = this.$route;
            let cs = this.$parent.$children;
            let appMain = null;
            for (let c of cs) {
                if (c.myName == "appMain") {
                    appMain = c;
                    break;
                }
            }
            this.$deleteCache(view.path, appMain);
                        
            let { fullPath } = to
            this.$router.replace({
                path: '/redirect' + fullPath
            });
        },
        fullScreen() {
            this.$emit("fullScreen");
        },
        close(views) {
            let to;
            if(!Array.isArray(views)){
                if (views.path === this.$route.path) {
                    // to = this.$store.state.tagsView.visitedViews.slice(-1)[0] || {};
                }
                views = [views];
            }
            for(let i=views.length-1; i >= 0 ; i--){
                let view = views[i];
                this.$deleteStore(view.path);
                let cs = this.$parent.$children;
                let appMain = null;
                for (let c of cs) {
                    if (c.myName == "appMain") {
                        appMain = c;
                        break;
                    }
                }
                this.$deleteCache(view.path, appMain);
                // if (view.path === this.$route.path) {
                    // to = this.$store.state.tagsView.visitedViews.slice(-1)[0] || {};
                // }else{
                    // let { fullPath } = to
                    // this.$router.replace({
                    //     path: '/redirect' + fullPath
                    // })
                // }
            }
            // if (Object.getOwnPropertyNames(to).length == 0){
            //     return;
            // }
            if (to) {
                this.$router.push(to);
            } else {
                let vs = this.$store.state.tagsView.visitedViews;
                if(vs.length > 0){
                    to = vs[vs.length -1];
                }else{
                    to = "/";
                }
                this.$router.push(to);
            }
        },
        closeOthers(view) {
            let vs = [];
            for(let v of this.visitedViews){
                if(view.path !== v.path){
                    vs.push(v); 
                }
            }
            this.close(vs);
        },
        closeAll() {
            this.close(this.visitedViews);
        },
        openMenu(tag, e) {
            const menuMinWidth = 105;
            const offsetLeft = this.$el.getBoundingClientRect().left; // container margin left
            const offsetWidth = this.$el.offsetWidth; // container width
            const maxLeft = offsetWidth - menuMinWidth; // left boundary
            const left = e.clientX - offsetLeft + 15; // 15: margin right

            if (left > maxLeft) {
                this.left = maxLeft;
            } else {
                this.left = left;
            }
            this.top = e.clientY;

            this.visible = true;
            this.selectedTag = tag;
        },
        closeMenu() {
            this.visible = false;
        },
    },
};
</script>

<style lang="scss" scoped>
.tags-view-container {
    height: 34px;
    width: 100%;

    .tags-view-wrapper {
        .tags-view-item {
            display: inline-block;
            position: relative;
            cursor: pointer;
            height: 26px;
            line-height: 26px;
            font-size: 12px;
            margin-left: 5px;
            margin-top: 4px;

            &:first-of-type {
                margin-left: 5px;
            }

            &:last-of-type {
                margin-right: 15px;
            }
        }
    }

    .contextmenu {
        margin: 0;
        z-index: 100;
        position: absolute;
        list-style-type: none;
        padding: 5px 0;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 400;

        li {
            margin: 0;
            padding: 7px 16px;
            cursor: pointer;
        }
    }
}
</style><style lang="scss">
//reset element css of el-icon-close
.tags-view-wrapper {
    overflow: auto;

    .tags-view-item {
        &.active {
            &.menuText {
                margin-left: 5px;
            }
        }

        .menuText {
             margin-left: 5px;
        }

        .el-icon-close {
            width: 16px;
            height: 16px;
            vertical-align: 2px;
            border-radius: 50%;
            text-align: center;
            transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
            transform-origin: 100% 50%;

            &:before {
                transform: scale(0.6);
                display: inline-block;
                vertical-align: -3px;
            }
        }
    }
}

@keyframes go {
    0% {
        transform: rotateZ(0);
    }

    100% {
        transform: rotateZ(360deg);
    }
}

.routateActive {
    animation-name: go;
    animation-duration: 1s;
    animation-iteration-count: 1;
}

.menuText {
    max-width: 100px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}





.in-out-translate-fade-enter-active,
.in-out-translate-fade-leave-active {
    transition: all 0.5s;
}

.in-out-translate-fade-enter,
.in-out-translate-fade-leave-active {
    opacity: 0;
}

.in-out-translate-fade-enter {
    transform: translate3d(100%, 0, 0);
}

.in-out-translate-fade-leave-active {
    transform: translate3d(-100%, 0, 0);
}
</style>
