'use strict'
const path = require('path')
const utils = require('./utils')
const webpack = require('webpack')
const config = require('../config')
const merge = require('webpack-merge')
const baseWebpackConfig = require('./webpack.base.conf')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const FriendlyErrorsPlugin = require('friendly-errors-webpack-plugin')
const portfinder = require('portfinder')
const { version, releaseTime } = require("../package.json")

const express = require('express')
const app = express()

var apiRoutes = express.Router();
app.use('/server.json', apiRoutes)
app.use('/config.json', apiRoutes)

const { createConfig } = utils;

var createServerConfig = function (compilation) {
  var serverConfig = require('../config/server.' + process.env.server + '.json')
  return serverConfig;
}

function resolve(dir) {
  return path.join(__dirname, '..', dir)
}

const hot = process.env.hot === "true";
const HOST = process.env.HOST
const PORT = process.env.PORT
//  && Number(process.env.PORT)

const devWebpackConfig = merge(baseWebpackConfig, {
  mode: 'development',
  module: {
    rules: utils.styleLoaders({
      sourceMap: config.dev.cssSourceMap,
      usePostCSS: true
    })
  },
  devtool: 'eval-cheap-module-source-map',

  devServer: {
    before(app) {
      app.get('/server.json', (req, res) => {
        try{

          res.json(createServerConfig());
        }catch(ex){
          res.json(JSON.stringify(ex));
        }
      }, (err) => {
        console.log(err)
      });
      app.get('/config.json', (req, res) => {
        try{

          res.json(createConfig({ ifStringify: false }));
        }catch(ex){
          res.json(JSON.stringify(ex));
        }
      }, (err) => {
        console.log(err)
      });
    },
    clientLogLevel: 'warning',
    hot,
    compress: true,
    host: HOST || config.dev.host,
    port: PORT,
    open: config.dev.autoOpenBrowser,
    overlay: config.dev.errorOverlay
      ? { warnings: false, errors: true }
      : false,
    publicPath: config.dev.assetsPublicPath,
    proxy: config.dev.proxyTable,
    quiet: true, // necessary for FriendlyErrorsPlugin
    watchOptions: {
      poll: config.dev.poll
    },
    disableHostCheck: true//如果hostname不是配置内的，将中断访问。默认为false
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env': require('../config/local.env'),
      PRO_VERSION: JSON.stringify(version),
      PRO_RELEASE_TIME: JSON.stringify(releaseTime)
    }),
    // extract css into its own file
    new MiniCssExtractPlugin({
      ignoreOrder: true,
      filename: utils.assetsPath('css/[name].css?v=' + version),
      chunkFilename: utils.assetsPath('css/[name].css?v=' + version)
    }),
    // new webpack.HotModuleReplacementPlugin(),
    // new webpack.optimize.AggressiveSplittingPlugin({
    //   minSize: 800000,
    //   maxSize: 1200000
    // }),
    new webpack.NamedModulesPlugin(),
    // https://github.com/ampedandwired/html-webpack-plugin
    new HtmlWebpackPlugin({
      filename: 'index.html',
      template: 'index.html',
      favicon: './favicon.ico',
      inject: true,
      templateParameters: {
        BASE_URL: config.dev.assetsPublicPath + config.dev.assetsSubDirectory,
      },
    }),
  ],
  optimization: {
    splitChunks: {
      chunks: 'all',
      minSize: 204800, // 超过20KB才拆分
      maxSize: 2048000, // 尝试限制单个块的最大体积（按需调整）
      cacheGroups: {
        libs: {
          name: 'chunk-libs',
          test: /[\\/]node_modules[\\/]/,
          priority: 10,
          chunks: 'initial' // 只打包初始时依赖的第三方
        },
        // 专门给异步 chunk 提取公共第三方包
        asyncVendors: {
          name: 'chunk-vendors',
          test: module => {
            // 只要是 node_modules 下，就纳入这里
            return /[\\/]node_modules[\\/]/.test(module.resource);
          },
          chunks: 'async',
          minChunks: 2,           // 至少被两个异步 chunk 引用
          priority: 15,
          reuseExistingChunk: true
        },
        // 再把异步 chunk 里的公共业务代码提取出来
        asyncCommon: {
          name: 'chunk-common',
          test: module => module.resource && module.resource.startsWith(path.resolve(__dirname, '../src')),
          chunks: 'async',
          minChunks: 2,           // 至少被两个异步 chunk 引用
          priority: 10,
          reuseExistingChunk: true
        }
      }
    },
  }
})

module.exports = new Promise((resolve, reject) => {
  portfinder.basePort = process.env.PORT
  //  || config.dev.port
  portfinder.getPort((err, port) => {
    if (err) {
      reject(err)
    } else {
      // publish the new Port, necessary for e2e tests
      process.env.PORT = port
      // add port to devServer config
      devWebpackConfig.devServer.port = port

      // Add FriendlyErrorsPlugin
      devWebpackConfig.plugins.push(
        new FriendlyErrorsPlugin({
          compilationSuccessInfo: {
            messages: [
              `Your application is running here: http://${
              devWebpackConfig.devServer.host
              }:${port}`
            ]
          },
          onErrors: config.dev.notifyOnErrors
            ? utils.createNotifierCallback()
            : undefined
        })
      )

      resolve(devWebpackConfig)
    }
  })
})
