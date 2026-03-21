export default [
  // --- Simulator (ตัวซิมจริง: เป็น target ของ iframe ที่ชี้ #/simulator) ---
  {
    path: "/simulator",
    name: "Simulator",
    meta: { public: true, breadcrumb: false, hide_drawer: true },
    component: () =>
      import("@/engine/components/editor/MiniRobotSimulator.vue"),
  },

  // --- Simulator host (หน้า UI ที่เป็น iframe + ปุ่ม กลับ/รีโหลด/เปิดหน้าต่างใหม่) ---
  {
    path: "/simulator-iframe",
    name: "SimulatorIframe",
    meta: { public: true, breadcrumb: false, hide_drawer: true },
    component: () => import("@/engine/views/SimulatorIframe.vue"),
  },

  // ... ที่เหลือของคุณ ...
  {
    path: "*",
    meta: { public: true },
    redirect: { path: "/404" },
  },
  {
    path: "/404",
    meta: { public: true },
    name: "NotFound",
    component: () => import("@/engine/views/page/NotFound.vue"),
  },
  {
    path: "/403",
    meta: { public: true },
    name: "AccessDenied",
    component: () => import("@/engine/views/page/Deny.vue"),
  },
  {
    path: "/500",
    meta: { public: true },
    name: "ServerError",
    component: () => import("@/engine/views/page/Error.vue"),
  },
  {
    path: "/login",
    meta: { public: true },
    name: "Login",
    component: () => import("@/engine/views/page/Login.vue"),
  },
  {
    path: "/",
    name: "Root",
    redirect: { name: "Editor" },
  },
  {
    path: "/editor",
    meta: { breadcrumb: false, hide_drawer: true },
    name: "Editor",
    component: () => import("@/engine/components/editor/Page.vue"),
  },
];
