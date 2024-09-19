
import { opsRequest } from "@/api/restful-api";


const getBoard = (id) => {
  return opsRequest({
    url: '/api/v1/customized/zjm/board/info',
    method: "get",
  });
};

const getBoardSettings = (id) => {
  return opsRequest({
    url: '/api/v1/customized/zjm/board/settings',
    method: "get",
  });
};

const setBoardSettings = (params) => {
  return opsRequest({
    url: '/api/v1/customized/zjm/board/settings',
    method: "put",
    data: params,
  });
};


export {
  getBoard,
  getBoardSettings,
  setBoardSettings
}
