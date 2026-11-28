import { createRouter, createWebHistory } from 'vue-router';

import StudentsView from '@/views/StudentsView.vue';
import CoursesView from '@/views/CoursesView.vue';
import EnrollmentsView from '@/views/EnrollmentsView.vue';
import NotFoundView from '@/views/NotFoundView.vue';

const APP_NAME = 'Student Records';

const router = createRouter({
  // History mode gives clean URLs such as /courses. The Express server sends index.html
  // for these paths, so refreshing a page works in production.
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: { name: 'students' } },
    { path: '/students', name: 'students', component: StudentsView, meta: { title: 'Students' } },
    { path: '/courses', name: 'courses', component: CoursesView, meta: { title: 'Courses' } },
    { path: '/enrollments', name: 'enrollments', component: EnrollmentsView, meta: { title: 'Enrollments' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: 'Page not found' } },
  ],
  scrollBehavior(to, from, savedPosition) {
    // Back/forward restores the previous scroll position; a new page starts at the top.
    return savedPosition ?? { top: 0 };
  },
});

// Keep the browser tab title in step with the current page.
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | ${APP_NAME}` : APP_NAME;
});

export default router;
