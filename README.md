## 简介

## 目录结构规划
 # build 目录为发布相关
 # config 目录为各个环境全局变量配置
 # mock mock数据,目前主要用于个人开发坏境调试
 # src 目录为主要业务功能存放代码位置
    src>api 所有restApi服务接口和服务存放
    src>app 存放各个业务的代码，主要按照模块和菜单划分
    src>app>components 系统控件（业务相关）
    src>components 下存放公共组件 按照组件来源分文件夹存储
    src>components>hite 海得公共组件(脱离业务的纯组件)

  # 规范说明：在hite目录下先以组件名称（去掉hite-）建立组件目录，组件目录下建立index.js文件，用于输出本组件。在组件目录下新建src文件夹，创建main.vue文件，用来实现组件封装。最后在hite目录下新建index.js文件，用来输出所有需要输出的组件，此文件在入口文件（main.js）注册后，组件即成为全局组件
    
    src>filter/index.js Vue 全局过滤器
    src>icons 动态编译的Svg图片
    src>lang 多语言支持
    src>router 存放路由信息
    src>store  全局状态管理
    src>styles 全局样式信息
    src>utils 功能工具类
    src>views 目录存放公共框架类页面，如404等
    
    src>mixins.js 全局的mixins

  # static 目录存放静态文件，第三方不打包资源等
    static>images 目录存放静态图片

## 开发

```bash

# 安装依赖
npm install

# 在某些操作系统可能有permission问题，执行下面的代替
npm install --legacy-peer-deps

# 如果慢，可以注册淘宝镜像
npm install --registry=https://registry.npm.taobao.org

# 全量命令
npm install --registry=https://registry.npm.taobao.org --legacy-peer-deps

# 启动开发服务
npm run dev

# 自定义服务启动
# 在文件package.json加入命令
# todo 配置文件解释
npm run echo
```

# 开发配置
端口配置: 
浏览器访问 http://localhost: + 端口配置

rest服务器配置


## 发布

# 构建生产环境
npm run build:prod
