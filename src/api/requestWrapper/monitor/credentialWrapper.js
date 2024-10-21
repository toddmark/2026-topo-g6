import credentialService from "@/api/monitor/credentialService.js";
import { getArray } from "@/utils/index";

export const fetchCredential = async (params = {}) => {
  const resourceId = params.resourceId;
  const protocols = getArray(params.protocols);
  const credentials = {};

  try {
    const res = await credentialService.getResourceCredential(resourceId);

    if (res.status != 200 || res.data == null) {
      return credentials;
    }

    const protocolFlags = protocols.reduce((map, protocol) => {
      map.set(protocol, true);
      return map;
    }, new Map());
    const ifGetAllProtocols = protocols.length === 0;
    const credentialPromiseList = [];

    for (let protocol in res.data) {
      if (ifGetAllProtocols || protocolFlags.get(protocol)) {
        const { credential } = res.data[protocol];
        credentialPromiseList.push(
          credentialService.get(credential).catch(() => {})
        );
      }
    }

    await Promise.all(credentialPromiseList).then((resultList) => {
      resultList = getArray(resultList);
      resultList.forEach((credentialRes) => {
        if (credentialRes?.status == 200) {
          credentials[credentialRes.data.protocol] = credentialRes.data;
        }
      });
    });
  } catch (err) {
    console.error(err);
  }

  return credentials;
};
