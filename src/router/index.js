import { createRouter, createWebHistory } from "vue-router";
import { dispatchCustomEvent, routerStateService } from "@/dependencies/csh-libs.js";
import HomeView from "@/views/HomeView.vue";
import { ref } from "vue";

const savedPosObj = ref({});

// requiredPermissions(array): list of all permissions required for a path location
// public(bool): Public path overrides any permissions declared in requiredPermissions
// public = false: Requires loggedIn(true) minimum
const router = createRouter({
	history: createWebHistory(),
	routes: [
		{
			path: "/",
			name: "home",
			component: HomeView,
			meta: { public: true, requiredPermissions: [] },
		},
		{
			path: "/movie-database",
			name: "MovieDatabase",
			component: () => import("../views/MovieDatabase.vue"),
			meta: { public: true, requiredPermissions: [], title: "Movie Database" },
		},
		{
			path: "/blog-reader",
			name: "BlogReader",
			component: () => import("../views/BlogReader.vue"),
			meta: { public: false, requiredPermissions: ["siteAdmin", "admin"], title: "Blogs" },
		},
		{
			path: "/verify",
			name: "Verify",
			component: () => import("../views/Verify.vue"),
			meta: { public: true, requiredPermissions: [], title: "Verify Code" },
		},
		{
			path: "/userpreferences",
			name: "User Preferences",
			component: () => import("../views/UserPreferences.vue"),
			meta: { public: false, requiredPermissions: [], title: "User Preferences" },
		},
		{
			path: "/chartjs",
			name: "ChartJS",
			component: () => import("../views/ChartJS.vue"),
			meta: { public: true, requiredPermissions: [], title: "ChartJS" },
		},
		{
			path: "/displayusers",
			name: "DisplayUsers",
			component: () => import("../views/DisplayUsers.vue"),
			meta: { public: false, requiredPermissions: ["siteAdmin", "admin"], title: "Users" },
		},
		{
			path: "/displayuserlogs",
			name: "DisplayUserLogs",
			component: () => import("../views/DisplayUserLogs.vue"),
			meta: { public: false, requiredPermissions: ["siteAdmin", "admin"], title: "User Logs" },
		},
		{
			path: "/resume",
			name: "ResumeView",
			component: () => import("../views/ResumeView.vue"),
			meta: { public: true, requiredPermissions: [], title: "Resume" },
		},
		{
			path: "/toggl",
			name: "Toggl",
			component: () => import("../views/Toggl.vue"),
			meta: { public: false, requiredPermissions: ["admin"], title: "Toggl Time Tracker" },
		},
		{
			path: "/simpleclock",
			name: "SimpleClock",
			component: () => import("../views/SimpleClock.vue"),
			meta: { public: false, requiredPermissions: ["siteAdmin", "admin"], title: "Simple Clock" },
		},
		{
			path: "/about",
			name: "about",
			component: () => import("../views/AboutView.vue"),
			meta: { public: true, requiredPermissions: [], title: "Profile" },
		},
		{
			path: "/:pathMatch(.*)*",
			name: "NotFound",
			component: () => import("@/views/NotFound.vue"),
			meta: { public: true, requiredPermissions: [], title: "404 - Not Found" },
		},
	],
	scrollBehavior(to, from, savedPosition) {
		if (to.hash) {
			return new Promise((resolve) => {
				setTimeout(() => {
					resolve({
						el: to.hash,
						behavior: "smooth",
					});
				}, 200);
			});
		}
		// If the browser back/forward button is pressed, maintain the saved position
		// if (savedPosition) {
		// 	return savedPosition;
		// }
		// Otherwise, always scroll to the top of the page
		// return { top: 0 };
	},
});

router.beforeEach((to, from) => {
	// The method scrollBehavior(to, from, savedPosition) does not work correctly with the fixed header/footer site layout.
	// The page scrolls inside #app, not the browser window: main.css makes #app fixed with overflow: hidden auto.
	// Vue Router’s savedPosition tracks the window’s scroll position, so it won’t capture #app.scrollTop
	// savedPosObj is a workaround that contains an object for each page. Example - [pageName]: { top: number, left: number }
	let app = document.getElementById("app");
	savedPosObj.value[from.name || to.name] = { top: app.scrollTop, left: app.scrollLeft };

	// Force Canonical Route
	// Strips trailing slash and triggers a clean redirect loop before permission parsing
	if (to.path !== "/" && to.path.endsWith("/")) {
		return {
			path: to.path.slice(0, -1),
			query: to.query,
			hash: to.hash,
		};
	}

	// Dispatch event must happen after the Force Canonical Route to prevent multiple events from executing
	dispatchCustomEvent("routerPathChange");

	document.title = to?.meta?.title ? `${to.meta.title} | Chris Hardwick | Web Developer` : "Chris Hardwick | Web Developer";

	// Checks for public path. Anything after this check requires loggedIn(true) minimum
	if (to.meta.public) return true;

	// Prevents crashes if a route configuration forgets to define 'requiredPermissions'
	const requiredPerms = to.meta.requiredPermissions || [];

	const permissions = routerStateService.getPermissions();

	switch (true) {
		case requiredPerms.includes("admin") && permissions.admin:
			return true;
		case requiredPerms.includes("siteAdmin") && permissions.siteAdmin:
			return true;
		case requiredPerms.includes("siteEditor") && permissions.siteEditor:
			return true;
		case requiredPerms.includes("contributor") && permissions.contributor:
			return true;
		case requiredPerms.includes("verified") && permissions.verified:
			return true;
		case requiredPerms.length === 0 && permissions.loggedIn:
			return true;
		default:
			let res = {
				message: "You do not have permission to access the requested location. Please, try logging in again.",
				success: false,
			};
			dispatchCustomEvent("routerNotify", res);
			// If from.path exists and isn't the current destination, go back. Otherwise drop to root.
			return from.path && from.path !== to.path ? from.path : { path: "/" };
	}
});

router.afterEach((to, from) => {
	const container = document.getElementById("app");

	// savedPosObj contains an object for each page. Example - [pageName]: { top: number, left: number }
	// See comment @router.beforeEach
	if (savedPosObj.value?.[to.name]) {
		container.scrollTo(savedPosObj.value?.[to.name]);
	} else {
		container.scrollTo({ top: 0, left: 0 });
	}
});

export default router;
