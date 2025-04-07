# hite-main-table控件

## 功能和职责
* 通用的可筛选，模糊查询，排序，分页等功能的列表页
* 数据查询的功能由使用者在事件回调中完成

## props

* config: v-model绑定，表格的定义，内容和格式如下:
    {
        selectMode: "multi",    --选择模式，非必填，可选值包括: multi(多选), single(单选), null(无)
        columns:[],             --列定义，结构如下 见static-table 的 columns 定义
                                    -- {    name: "flag"    -- 数据字段
                                            label: "标记",  -- 标题
                                            width:80,       -- 宽度 非必填，默认100
                                            widthFixed:true -- 固定宽度 非必填，默认false
                                            sortable: true,     -- 是否可排序，非必填，默认值 true
                                            search: true,   -- 是否可搜索(包括高级搜索和模糊匹配)，非必填，默认值 true
                                            type: String,   -- 类型，非必填, 默认String
                                                                    目前可选项String, Date, "enum", "router", "template", "eval", "ip", "person", "meta"
                                                                    每种类型的使用方法另外介绍
                                            enum: ""        -- 枚举，非必填，type为 "enum" 时使用
                                            options:[],     -- 选项，非必填，type为 "enum" 时使用
                                            router:         -- 路由信息，当type为 "router"时使用
                                                                    -- 格式如下： {name: "dictionaryDetail", params: "name"}  还有其他格式，回头补充
                                            progress:       -- 是否进度条展示，默认false。type为 "perf" 时使用
                                            isRequired: false -- 表头项是否有红色的*号，默认没有。如果为true，则该表头有红色的*号
                                            isBoolean: true -- 为true, 此项高级搜索，值会显示下拉框：是/否
                                            hidden: boolean或者function。是否隐藏，默认不隐藏。当值为true或者返回true，则隐藏
                                            enumMultiple: false -- 是否是多个枚举拼接，每个枚举名以','分隔。默认false
                                            divisor: undefined -- 单位转换时才需要传。单位转换的因子，默认1000
                                            containRoot: false -- type为meta时有效，高级搜索，资源类型级联选择器是否包含root
                                            hideQuickFilter: undefined -- 当 enum 存在时，是否隐藏此列在右侧快捷展示
                                        },
        refresh:                --自动刷新方式 参数同hite-beeper如下
                                {
                                    type: "websocket",      -- 类型， 目前支持websocket 和 timer（自动刷新）, 默认为websocket
                                    topics: ["form-add"],   -- websocket监听的topics, 可支持多个，当只有一个时，也可写成 topics:"form-add"
                                                               仅在type 为 websocket时生效
                                    timeout: 60,            -- 自动刷新间隔，单位秒
                                    onActivated:  true      -- 仅在页面activated 时刷新，默认true，两种类型都会生效
                                },
        cellStyleFun: -- 单元格的 style 的回调方法。当列类型是template,且是彩色字体时，show-overflow-tooltip三个点的颜色可以通过该属性配置和单元格字体颜色一样
        tableHeight: -- 表格高度，传入该值，则表头固定
        showEmptyImg: false -- 数据为空时，是否显示为空的图标。默认不显示，true则显示
        showIndex: -- 是否显示索引。默认false（不显示），true显示
        dragRow: --是否显示行拖拽，启用此功能，必须配置rowKey，否则拖拽不正常。默认false（不显示），true显示
        rowKey: --行数据的 Key，用来优化 Table 的渲染
        hideExpand: --对type="expand"的展开列，是否隐藏展开列
        operation:              --操作列信息，格式如下
                                    {
                                        label: "操作"   -- 操作列标题 非必填
                                        width: 100      -- 操作列宽度 非必填
                                        actions: []     -- 操作 具体格式如下
                                                            {
                                                                label: "删除",      -- 显示名
                                                                icon: "",           -- 图标 当图标为空时，显示label
                                                                act:                -- 操作，必须是个function, 参数 row, index
                                                                validate:           -- 校验，非必填，必须是个function, 参数 row, index，返回true/false
                                                                hide:true           -- 不可操作模式，非必填，默认false, 当validate false时，是否隐藏此动作
                                                            }
        }
* page： 当页数据
  searchBar：是否显示搜索栏，true：显示；false：不显示。默认true(显示)
  immediate: 表格初始化完毕是否立即请求接口，true：是；false：否。默认true(是),
  paginationBrief：分页组件是否简短显示(不显示前往XX页，类似资产同步的弹框需要节约空间)
  showOperation：是否显示操作列(在点击节点，要求有的节点显示操作列，有的节点不显示操作列时可用)。默认true

## events
* load: 加载回调, 回调参数:config(通用的分页查询参数), 手动完成数据加载，需要修改 config.total
    EQ("=","等于"),
    NE("!=","不等于"),
    LT("<","小于"),
    GT(">","大于"),
    LE("<=","小于等于"),
    GE(">=","大于等于"),
    LIKE("like","包含"),
    NOT_LIKE("not like","包含"),
    IN("in","是"),
    N_I("not in","是"),
    BT("between","是"),
    IS_N("is null","是"),
    IS_NN("is not null", "不是");

## methods
* reloadData: 手动刷新数据，执行此method回触发 load event
* getSelection: 读取当前表格的选中情况，返回值selection, 当单选时为object, 多选时为数组

## demo
可参考 dictionary/index.vue
