import request from '@/utils/request'
import server from './server.js'

export function ssoRequest(config) {
  return request(Object.assign(config, {
    baseURL: server.getServer().sso
  }))
}

export function opsRequest(config) {
  return request(Object.assign(config, {
    baseURL: server.getServer().ops
  }))
}

export function cmdbRequest(config) {
  return request(Object.assign(config, {
    baseURL: server.getServer().cmdb
  }))
}

export function monitorRequest(config) {
  return request(Object.assign(config, {
    baseURL: server.getServer().monitor
  }))
}

