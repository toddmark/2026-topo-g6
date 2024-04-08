import credentialService from "@/api/monitor/credentialService.js";

export const fetchCredential = async ({ resourceId, type }) => {
  let result = null;

  try {
    const credentialListRes = await credentialService.getResourceCredential(
      resourceId
    );

    if (credentialListRes.status != 200 || credentialListRes.data == null) {
      this.$errorTip(credentialListRes.message || "获取访问凭据失败");
      return result;
    }

    for (let key in credentialListRes.data) {
      if (key === type) {
        const { credential } = credentialListRes.data[key];
        const credentialRes = await credentialService.get(credential);

        if (credentialRes.status == 200) {
          result = credentialRes;
        } else {
          this.$errorTip(res.message);
        }

        break;
      }
    }
  } catch (err) {
    console.error(err);
  }

  return result;
};
