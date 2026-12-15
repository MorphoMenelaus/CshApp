<template>
	<BackgroundOverlay :class="isMobile ? 'mobile' : ''" />

	<div id="loading-icon" :class="showHideLoader ? 'loading' : ''">
		<div class="spinner-comet"></div>
	</div>

	<div id="mobile-landscape" class="rotate-warning background-img">
		<h2>For best user experience,<br />landscape view is not supported on mobile devices.</h2>
		<p>Please rotate your mobile device to portrait view.</p>
	</div>

	<div v-if="!appState?.isLoggedOn || appState?.userName == 'guest'" id="dark-mode-check" :class="{ themed: userSetTheme, about: route.name === 'about' }">
		<label for="uiDarkMode" title="Toggle light/dark theme">
			<img class="theme-icon" src="/icons/theme.png" alt="Theme" />
		</label>
		<input id="uiDarkMode" title="Toggle light/dark theme" type="checkbox" v-model="uiDarkMode" />
	</div>

	<div v-if="!appState?.isLoggedOn && !isMobile" :class="['register-link', { about: route.name === 'about' }]">
		<span
			>New User? <span class="link" @click="showRegisterUserComponent(false, true)" title="Click to register">Register here</span>.<br />Or login as
			username "guest"</span
		>
	</div>

	<HeaderMain :appState="appState" :isMobile="isMobile" :sharedUpdateStatus="sharedUpdateStatus" :mobileDropdownClose="mobileDropdownClose" />

	<Login :appState="appState" :loginShow="loginShow" :forceLogoutEvent="forceLogoutEvent" :isMobile="isMobile" />

	<RouterView
		id="view"
		:appState="appState"
		:uiDarkMode="uiDarkMode"
		:isMobile="isMobile"
		:windowWidth="windowWidth"
		:forceLogoutEvent="forceLogoutEvent"
		:class="{ mobile: isMobile }"
	/>

	<FooterMain :isMobile="isMobile" />

	<Transition name="fade">
		<component :is="currentComponent" :appState="appState" :isMobile="isMobile" :class="{ mobile: isMobile }" />
	</Transition>

	<div id="ai-button" v-if="appState?.isLoggedOn && (appState?.permissions.admin || appState?.permissions.siteAdmin)">
		<img class="gemini" title="Gemini AI" src="https://cdn.hardwick.design/svg/google_gemini_icon_2025.svg" />
		<button class="btn" @click="currentComponent = 'GeminiJobMatch'" title="Gemini Job Match">
			<img class="g-icon" src="https://cdn.hardwick.design/svg/job-search-symbol-white.svg" />
		</button>
		<button class="btn" @click="currentComponent = 'GeminiExplainCode'" title="Gemini Code Review">
			<img class="g-icon" src="https://cdn.hardwick.design/svg/code-review-white.svg" />
		</button>
		<button class="btn question" @click="currentComponent = 'GeminiChat'" title="Gemini Questions">❓</button>
	</div>
</template>

<script>
import { provide, inject } from "vue";
import { useRoute } from "vue-router";
import { useWindowEvent } from "@/composables/useCommonEvents.js";
import BackgroundOverlay from "@/components/BackgroundOverlay.vue";
import HeaderMain from "@/components/HeaderMain.vue";
import FooterMain from "@/components/FooterMain.vue";
import Login from "@/components/Login.vue";
import Register from "@/components/Register.vue";
import ContactForm from "@/components/ContactForm.vue";
import GeminiChat from "@/components/GeminiChat.vue";
import GeminiJobMatch from "@/components/GeminiJobMatch.vue";
import GeminiExplainCode from "@/components/GeminiExplainCode.vue";
import { Storage, tokenCheck, dispatchCustomEvent, stateUpdateService, routerStateService } from "@/dependencies/csh-libs.js";

export default {
	components: {
		BackgroundOverlay,
		HeaderMain,
		FooterMain,
		Login,
		Register,
		ContactForm,
		GeminiChat,
		GeminiJobMatch,
		GeminiExplainCode,
	},
	data() {
		return {
			route: useRoute(),
			baseUrl: inject("baseUrl"),
			sharedUpdateStatus: {},
			forceLogoutEvent: {},
			mobileDropdownClose: null,
			recall: new Storage(),
			body: document.getElementsByTagName("body"),
			appState: {},
			currentComponent: null,
			isMobileDevice: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent),
			isMobile: window.innerWidth < 1024,
			isMobileLandscape:
				screen.orientation.type.includes("landscape") && window.innerHeight < 600 && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent),
			windowWidth: window.innerWidth,
			uiDarkMode: false,
			isHidden: false,
			lastScrollTop: 0,
			threshold: 50,
			showHideLoader: false,
			loginShow: false,
			userSetTheme: false,
		};
	},
	watch: {
		uiDarkMode() {
			this.setThemePreference();
			dispatchCustomEvent("uiDarkModeChange", this.uiDarkMode);
		},
		currentComponent() {
			this.mobileDropdownClose = this.currentComponent ? true : false;
		},
	},
	methods: {
		setThemePreference() {
			let newTheme = this.uiDarkMode ? "dark" : "light";
			localStorage.setItem("theme", newTheme);
			this.userSetTheme = true;
			if (this.uiDarkMode) {
				this.body[0].classList.add("uiDarkMode");
			} else {
				this.body[0].classList.remove("uiDarkMode");
			}
		},
		getThemePreference() {
			let savedTheme = localStorage.getItem("theme");
			if (savedTheme) {
				this.userSetTheme = true;
				return savedTheme;
			}
			// If the user has never saved an override, set default to light
			return "light";
		},
		checkOrientation() {
			this.isMobileLandscape =
				screen.orientation.type.includes("landscape") && window.innerHeight < 600 && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
		},
		async initialSetup() {
			this.recallAppState();
			if (this.appState?.accessToken) {
				let checkTokens = await tokenCheck(this.appState);
				if (!checkTokens?.tokenValid) {
					let res = {
						code: 403,
						message: "Refresh Token Expired. Please login again.",
						success: false,
						forced: true,
					};
					this.forceLogoutEvent = res;
				}
			}
		},
		showRegisterUserComponent(login = false, register = false) {
			this.currentComponent = register ? "Register" : null;
			this.loginShow = login;
		},
		recallAppState() {
			this.appState = this.recall.get();
			routerStateService.setPermissions(this.appState?.permissions, this.appState?.isLoggedOn);
			this.uiDarkMode = this.appState?.user?.uiDarkMode || false;
		},
		handleStateUpdateEvent() {
			this.updateAppState(stateUpdateService.getState());
		},
		updateAppState(newState) {
			this.appState = newState;
			routerStateService.setPermissions(newState?.permissions, newState?.isLoggedOn);
			this.recall.save(this.appState);
			if (this.appState.hasOwnProperty("user")) {
				this.uiDarkMode = this.appState.user?.uiDarkMode || false;
			}
		},
	},
	async created() {
		let defaultStatus = {
			code: 403,
			message: "Session Expired. Please login again.",
			success: false,
			forced: true,
		};
		provide("forceLogout", (status = defaultStatus) => (this.forceLogoutEvent = status));
		provide("updateAppState", this.updateAppState);
		provide("initialSetup", this.initialSetup);
		provide("showHideLoader", (bool) => (this.showHideLoader = bool));
		provide("loginShow", (bool) => (this.loginShow = bool));
		provide("registerUser", (bool) => (this.currentComponent = bool ? "Register" : null));
		provide("contactEmail", (bool) => (this.currentComponent = bool ? "ContactForm" : null));
		provide("sendUpdateStatus", (payload) => (this.sharedUpdateStatus = payload));
		provide("mobileDropdownEvent", (bool) => (this.mobileDropdownClose = bool));
		provide("closeChat", () => (this.currentComponent = null));
		screen.orientation.addEventListener("change", this.checkOrientation);
		useWindowEvent("appStateChange", this.handleStateUpdateEvent);
		useWindowEvent("forceLogout", (e) => (this.forceLogoutEvent = e?.detail));
		useWindowEvent("routerNotify", (e) => (this.sharedUpdateStatus = e?.detail));
		useWindowEvent("keydown", (down) => {
			if (down.key === "Escape") this.currentComponent = null;
		});
		useWindowEvent("resize", () => {
			this.isMobile = window.innerWidth < 1024;
			this.windowWidth = window.innerWidth;
			this.checkOrientation();
		});
		useWindowEvent("storage", (event) => {
			if (event.key === this.recall.getstorageKey()) {
				this.recallAppState();
			}
		});
		useWindowEvent("routerPathChange", () => (this.currentComponent = null));
		this.checkOrientation();
		this.initialSetup();
	},
	mounted() {
		let savedTheme = this.getThemePreference();
		this.uiDarkMode = savedTheme === "dark" ? true : false;
	},
};
</script>

<style scoped>
span.link {
	font-weight: bold;
}

.register-link .link {
	color: #0740d9;
}

.register-link .link:hover {
	color: #ff6600;
}

#dark-mode-check {
	position: absolute;
	position: fixed;
	bottom: 4em;
	left: 15px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-direction: column;
	/* width: 6em; */
	z-index: 1;
	transition: opacity 0.2s;
	user-select: none;
}

#dark-mode-check.about,
.register-link.about {
	position: fixed;
	/* right: 15px; */
	top: unset;
	bottom: 4em;
}

.themed {
	opacity: 0.5;
}

.themed:hover {
	opacity: 1;
}

.register-link {
	right: 20px;
	position: absolute;
	position: fixed;
	bottom: 4em;
	font-weight: bold;
	z-index: 4;
	color: #000;
	display: none;
}

.uiDarkMode .register-link {
	color: #fff;
}

#dark-mode-check label {
	font-weight: 500;
	cursor: pointer;
}

.uiDarkMode #dark-mode-check label {
	font-weight: normal;
}

input[type="checkbox"] {
	display: none;
}

.theme-icon {
	width: 32px;
	height: 32px;
	object-fit: contain;
}

.uiDarkMode .theme-icon {
	filter: invert(1);
}

header {
	line-height: 1.5;
	max-height: 100vh;
}

.logo {
	display: block;
	margin: 0 auto 2rem;
}

nav {
	width: 100%;
	font-size: 12px;
	text-align: center;
	margin-top: 2rem;
}

nav a.router-link-exact-active {
	color: var(--color-text);
}

nav a.router-link-exact-active:hover {
	background-color: transparent;
}

nav a {
	display: inline-block;
	padding: 0 1rem;
	border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
	border: 0;
}

.rotate-warning {
	position: fixed;
	inset: 0;
	background-color: #1a1a1a;
	color: #fff;
	z-index: 999999;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	text-align: center;
	padding: 15px;
	background-position-y: top;
}

#loading-icon {
	display: none;
	align-content: center;
	justify-content: center;
	position: fixed;
	top: 94px;
	left: 0;
	right: 0;
	bottom: 0;
	width: 100vw;
	background-color: rgb(0 0 0 / 50%);
	backdrop-filter: blur(5px);
	transition: background-color 0.3 ease-in-out;
	z-index: 15000;
}

#loading-icon.loading {
	display: grid;
}

#ai-button {
	display: flex;
	flex-direction: column;
	position: fixed;
	bottom: 60px;
	left: 1em;
	z-index: 3;
	background-color: hsl(250deg 100% 20% / 70%);
	padding: 0.5em;
	border-radius: 10px;
	border: 1px solid;
	height: 2.8em;
	overflow: hidden;
	transition: 0.2s;
	interpolate-size: allow-keywords;
	cursor: pointer;
}

#ai-button:hover {
	height: 12em;
	height: fit-content;
}

#ai-button .btn {
	margin-bottom: 1em;
	padding: 0.25em 0.5em;
}

#ai-button .btn:last-child {
	margin-bottom: 0.2em;
}

#ai-button .question {
	font-size: 22px;
	margin-bottom: 0.5em;
}

.gemini,
.g-icon {
	width: 32px;
	height: 32px;
	align-self: center;
}

.gemini {
	margin-bottom: 0.6em;
}

.g-icon {
	margin-top: 0.2em;
}

@media (min-width: 1024px) {
	header {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100000;
	}

	.logo {
		margin: 0 2rem 0 0;
	}

	header .wrapper {
		display: flex;
		place-items: flex-start;
		flex-wrap: wrap;
	}

	nav {
		text-align: left;
		margin-left: -1rem;
		font-size: 1rem;

		padding: 1rem 0;
		margin-top: 1rem;
	}

	#ai-button {
		bottom: 75px;
	}
}

#mobile-landscape {
	display: none;
}

@media (orientation: landscape) and (max-width: 932px) and (max-height: 450px) and (hover: none) {
	#mobile-landscape {
		display: flex;
	}
}
</style>
