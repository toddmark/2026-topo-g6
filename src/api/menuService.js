'use strict';
import {opsRequest} from '@/api/restful-api'


const queryMenu = () => {
  return opsRequest({
    url: 'api/menu',
    method: 'get',
    params: {}
  })
}

export default {
  queryMenu,
}
