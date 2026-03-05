import Vue from 'vue';
import Router from 'vue-router';
import paths from './paths';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

Vue.use(Router);

// ตั้งค่าแถบโหลด
NProgress.configure({ showSpinner: false, trickleSpeed: 120 });

const router = new Router({
  mode: 'hash',       // ใช้ hash mode ให้ตรงกับโค้ดคุณ
  base: '/',          // พื้นฐานเป็น root
  linkActiveClass: 'active',
  scrollBehavior(to, from, savedPosition) {
    // กลับไปตำแหน่งเดิมเวลา back/forward
    if (savedPosition) return savedPosition;
    return { x: 0, y: 0 };
  },
  routes: paths,
});

// router guards
// router.beforeEach((to, from, next) => {
//   NProgress.start();
//   // ตั้ง title จาก meta
//   document.title = (to.meta && to.meta.title) || 'KBPro IDE';
//   next();
// });

router.afterEach(() => {
  NProgress.done();
});

// กันเคส lazy-load พัง (เช่น Loading chunk failed)
router.onError((err) => {
  const chunkFailed = /Loading chunk \d+ failed/i.test(err && err.message);
  if (chunkFailed) {
    const { fullPath } = router.currentRoute;
    // ลองเข้าเส้นทางเดิมอีกครั้ง หรือรีเฟรชหน้า
    router.replace(fullPath).catch(() => window.location.reload());
  }
});

export default router;
