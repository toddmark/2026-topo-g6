'use strict'
const path = require('path')
const utils = require('./utils')
const config = require('../config')
const { VueLoaderPlugin } = require('vue-loader')
const MonacoWebpackEsmPlugin = require('monaco-editor-esm-webpack-plugin') //使用require,esm版本
const vueLoaderConfig = require('./vue-loader.conf')
const HappyPack = require('happypack')
const { version } = require("../package.json")
// require('babel-polyfill')

const { cacheLoader } = utils;

function resolve(dir) {
  return path.join(__dirname, '..', dir)
}

module.exports = {
  context: path.resolve(__dirname, '../'),
  entry: {
    app: [
      // 'babel-polyfill',
       './src/main.js']
  },
  output: {
    path: config.build.assetsRoot,
    filename: '[name].js?v=' + version,
    chunkFilename: '[name].js?v=' + version,
    publicPath: process.env.NODE_ENV === 'production' ?
      config.build.assetsPublicPath :
      config.dev.assetsPublicPath
  },
  resolve: {
    extensions: ['.js', '.vue', '.json'],
    alias: {
      'vue$': 'vue/dist/vue.common.js',
      '@': resolve('src'),
      'static': resolve('static'),
      '@static': resolve('static'),
    }
  },
  module: {
    rules: [
      // ...(config.dev.useEslint ? [createLintingRule()] : []),
      {
        test: /\.vue$/,
        use: [
          cacheLoader,
          {
            loader: 'vue-loader',
            options: vueLoaderConfig,
          },
        ],
      },
      {
        test: /\.js$/,
        // 把对 .js 文件的处理转交给 id 为 babel 的 HappyPack 实例
        use: [cacheLoader, 'happypack/loader?id=babel'],
        // 排除 node_modules 目录下的文件，node_modules 目录下的文件都是采用的 ES5 语法，没必要再通过 Babel 去转换
        include: [
          resolve('src'),
          resolve('test'),
          resolve('node_modules/webpack-dev-server/client'),
          resolve('/node_modules/_element-ui@2.13.2@element-ui/src'),
          resolve('/node_modules/_element-ui@2.13.2@element-ui/packages'),
          resolve('/node_modules/_vue-image-crop-upload@2.5.0@vue-image-crop-upload'),
          resolve('/node_modules/@xterm/xterm/lib/xterm.js'),
        ],
        exclude: path.resolve(__dirname, 'node_modules'),
      },
      {
        test: /\.js/,
        enforce: 'pre',
        include: /node_modules[\\\/]monaco-editor[\\\/]esm/,
        use: [cacheLoader, MonacoWebpackEsmPlugin.loader],
      },
      {
        test: /\.svg$/,
        include: [resolve('src/icons')],
        loader: 'svg-sprite-loader',
        options: {
          symbolId: 'icon-[name]'
        }
      },
      {
        test: /\.(jpe?g|gif|webp|svg)(\?.*)?$/,
        loader: 'url-loader',
        exclude: [resolve('src/icons')],
        options: {
          limit: 8192, // 8KB = 8 * 1024 = 8192字节
          name: utils.assetsPath('img/[name].[hash:7].[ext]?v=' + version)
        }
      },
      {
        test: /\.png$/,
        loader: 'url-loader',
        options: {
          limit: 4096,
          name: utils.assetsPath('img/[name].[hash:7].[ext]?v=' + version)
        }
      },
      {
        test: /\.(mp4|webm|ogg|mp3|wav|flac|aac)(\?.*)?$/,
        loader: 'url-loader',
        options: {
          limit: 10000,
          name: utils.assetsPath('media/[name].[hash:7].[ext]?v=' + version)
        }
      },
      {
        test: /\.(woff2?|eot|ttf|otf)(\?.*)?$/,
        loader: 'url-loader',
        options: {
          name: utils.assetsPath('fonts/[name].[hash:7].[ext]?v=' + version)
        }
      },
      {
        test: /\.js$/,
        loader: 'babel-loader',
        options: {
          cacheDirectory: true, // 开启缓存
        },
        include: [
          resolve('src'),
          resolve('static'),
          // resolve('nodejs'),
          resolve('/node_modules/_element-ui@2.13.2@element-ui'),
          resolve('/node_modules/element-ui'),
        ]
      }
    ]
  },
  plugins: [
    new MonacoWebpackEsmPlugin(),

    new HappyPack({
      // 用唯一的标识符 id 来代表当前的 HappyPack 是用来处理一类特定的文件
      id: 'babel',
      // 如何处理 .js 文件，用法和 Loader 配置中一样
      loaders: ['babel-loader?cacheDirectory'],
      // ... 其它配置项
      threads: 2
    }),

    new VueLoaderPlugin(),
  ],
  node: {
    // prevent webpack from injecting useless setImmediate polyfill because Vue
    // source contains it (although only uses it if it's native).
    setImmediate: false,
    // prevent webpack from injecting mocks to Node native modules
    // that does not make sense for the client
    dgram: 'empty',
    fs: 'empty',
    net: 'empty',
    tls: 'empty',
    child_process: 'empty'
  }
}
