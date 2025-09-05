## 简介

## 目录结构规划
 ### build 目录为发布相关
 ### config 目录为各个环境全局变量配置
 ### src 目录为主要业务功能存放代码位置
    src>api 所有restApi服务接口和服务存放
    src>app 存放各个业务的代码，主要按照模块和菜单划分
    src>app>components 系统控件（业务相关）
    src>components 下存放公共组件 按照组件来源分文件夹存储
    src>components>hite 海得公共组件(脱离业务的纯组件)

 ### 规范说明：
   * 在hite目录下先以组件名称（去掉hite-）建立组件目录，组件目录下建立index.js文件，用于输出本组件。
   * 在组件目录下新建src文件夹，创建main.vue文件，用来实现组件封装。
   * 最后在hite目录下新建index.js文件，用来输出所有需要输出的组件，此文件在入口文件（main.js）注册后，组件即成为全局组件
    
    src>filter/index.js Vue 全局过滤器
    src>icons 动态编译的Svg图片
    src>lang 多语言支持
    src>router 存放路由信息
    src>store  全局状态管理
    src>styles 全局样式信息
    src>utils 功能工具类
    src>views 目录存放公共框架类页面，如404等

    src>mixins.js 全局的mixins

 ### static 目录存放静态文件，第三方不打包资源等
    static>images 目录存放静态图片

 ### 图片引用说明
 1. css background引用图片
  ```css
  background-image: url("~static/images/login.svg");
  ```
 2. html img引用图片
  ```html
  <img src="@static/images/login.svg" />
  ```
 3. js引用图片
  ```js
  require('@static/images/topo/lineHelp.svg')
  ```
    
## 开发
### 环境构建
```bash
安装依赖
npm install

在某些操作系统可能有permission问题，执行下面的代替
npm install --legacy-peer-deps

如果慢，可以注册淘宝镜像
npm install --registry=https://registry.npmmirror.com

全量命令
npm install --registry=https://registry.npmmirror.com --legacy-peer-deps

启动开发服务
npm run dev

自定义服务启动
在文件package.json加入命令
todo 配置文件解释
npm run echo
```

### 开发配置
端口配置:
浏览器访问 http://localhost: + 端口配置

rest服务器配置

### 发布

### 构建生产环境
npm run build:prod


## Git Commit Message 规范模板
### Commit Message 格式
```html
<type>[(scope)]: <subject>
// 空行
[body]
// 空行
[footer]
```

### 字段说明

| 字段      | 是否必填 | 描述                            |
|---------|------|-------------------------------|
| type    | 必填   | 提交类型（比如 feat、fix 等）           |
| scope   | 选填   | 影响范围（比如 module、file 等）        |
| subject | 必填   | 简短描述（不超 50 字符）                |
| body    | 选填   | 详细描述（可多行）                     |
| footer  | 选填   | 关联 issue、BREAKING CHANGES 等   |

### 常用 type 列表

| type     | 含义                 |
|----------|--------------------|
| feat     | 新功能                |
| fix      | 修复 Bug             |
| docs     | 文档更新               |
| style    | 代码格式（不影响功能，如空格等）   |
| refactor | 代码重构（既不是新功能也不是修复）  |
| perf     | 性能优化               |
| test     | 增加或修改测试            |
| chore    | 构建流程或辅助工具变动        |
| revert   | 回滚某次提交             |

### 写作规范
#### subject
*   不能以大写字母开头
*	不在末尾加句号
*	不超过 50 个字符
#### body
*	使用英文或中英文均可，但不要中英文混杂
*	解释为什么而不是仅做什么
#### footer
*	如果是破坏性改动（BREAKING CHANGE），一定写在 footer
*	如果关联 issue，比如：

### Commit 示例
#### 新增功能
```html
feat(component): add Button.vue component

- 新增通用 Button 组件
- 支持 primary、secondary 两种类型
```
#### 修复 bug
```html
fix(router): correct redirect path after login

修复登录后跳转路径错误的问题
```
#### 样式修改
```html
style(login): adjust margin for input fields
```
#### 重构
```html
refactor(store): migrate user module to pinia

- 将 user vuex module 替换为 pinia
- 简化了 state 管理逻辑
```
#### 文档
```html
docs(readme): add project setup instructions
```
#### 性能优化
```html
perf(list): improve rendering performance on large data

使用虚拟列表优化大数据渲染性能
```
#### 构建配置
```html
chore(deps): upgrade vue-router to 4.2.0
```
#### 回滚
```html
revert: feat(component): add Button.vue component

由于 UI 样式不符合设计稿，暂时回滚
```
#### BREAKING CHANGE 示例
```html
feat(router): rename dashboard route path

BREAKING CHANGE: 路由路径 /dashboard 被修改为 /home-dashboard，需更新相关链接
```