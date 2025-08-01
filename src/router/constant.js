import frame from "@/views/frame/index.vue";
export const constantRoutes = [
  {
    path: "/redirect",
    component: frame,
    hidden: true,
    children: [
      {
        path: "/redirect/:path*",
        component: () => import("@/views/redirect/index"),
      },
    ],
  },
  {
    path: "/login",
    component: () => import("@/views/login/index"),
    hidden: true,
  },
  {
    path: "/auth-redirect",
    component: () => import("@/views/login/auth-redirect"),
    hidden: true,
  },
  {
    path: "/industrial-screen",
    component: () => import("@/app/home/industrialScreen/index.vue"),
    hidden: true,
  },
  {
    path: "/widesreen/zjm",
    component: () => import("@/app/wideScreen/zjm/index.vue"),
    hidden: true,
  },
  {
    path: "/widesreen/liuZhuangMeiKuang",
    component: () => import("@/app/wideScreen/LiuZhuangMeiKuang/index.vue"),
    hidden: true,
  },
  {
    path: "/widesreen/xiaoZhuangMeiKuang",
    component: () => import("@/app/wideScreen/XiaoZhuangMeiKuang/index.vue"),
    hidden: true,
  },
  {
    path: "/widesreen/datongSouthOamCenter",
    component: () => import("@/app/wideScreen/hightway/datongSouthOamCenter/index.vue"),
    hidden: true,
  },
  {
    path: "/widesreen/sxHwOmCenter",
    component: () => import("@/app/wideScreen/hightway/sxHwOmCenter/index.vue"),
    hidden: true,
  },
  {
    path: "/widesreen/datongSouthOamCenter",
    component: () => import("@/app/wideScreen/hightway/datongSouthOamCenter/index.vue"),
    hidden: true,
  },
  {
    path: "/widesreen/sxHwOmCenter",
    component: () => import("@/app/wideScreen/hightway/sxHwOmCenter/index.vue"),
    hidden: true,
  },
];
