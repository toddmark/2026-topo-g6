import {warehouseRequest} from '@/api/restful-api'

function getList() {
  return warehouseRequest({
    url: '/api/data/list',
    method: 'get',
  });
}
function fileDownload(type, name) {
  return warehouseRequest({
    url: `/api/download/${type}/${name}`,
    method: 'get',
    responseType: 'blob'
  });
}

export default {
  getList,
  fileDownload
};
