'use strict';
import { opsRequest } from '@/api/restful-api'

//分页
const page = (params) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/page',
    method: 'post',
    data: params
  })
}

//删除
const deleteBoardCard = (ids) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/' + ids,
    method: 'delete'
  })
}
//复制
const copyBoardCard = (params) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/copy',
    method: 'post',
    data: params
  })
}
//新增
const createBoardCard = (params) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/create',
    method: 'post',
    data: params
  })
}
//编辑
const updateBoardCard = (params) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/update',
    method: 'put',
    data: params
  })
}

const getBoardCard = (id) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/' + id,
    method: 'get'
  })
}

export default {
  page,
  deleteBoardCard,
  copyBoardCard,
  createBoardCard,
  updateBoardCard,
  getBoardCard,
}
