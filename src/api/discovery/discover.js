import {monitorRequest} from '@/api/restful-api'

const start = (data) => {
  // let data = {};
  // if(typeof params == "number"){
  //   data.id = params;
  // }else{
  //   data = params;
  // }
  return monitorRequest({
    url: '/api/v1/discovery/start',
    method: 'post',
    data: data
  })
}

const stop = (id) => {
  return monitorRequest({
    url: '/api/v1/discovery/stop/' + id,
    method: 'post',
    data: {}
  })
}

const stopPlan = (id) => {
  return monitorRequest({
    url: '/api/v1/discovery/stopPlan/' + id,
    method: 'post',
    data: {}
  })
}

export default {
  start,
  stop,
  stopPlan
}
