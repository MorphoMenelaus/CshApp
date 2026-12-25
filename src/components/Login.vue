<template>
	<div class="login-status">
		<div v-if="appState?.isLoggedOn">
			<span>{{ appState.userName }}</span>
			<button class="btn" type="button" @click="openConfirmDialog()">Logout</button>
			<RouterLink class="unverified link" v-if="!appState?.permissions.verified" to="/verify">Click to Verify Account</RouterLink>
			<RouterLink
				v-if="appState?.permissions.verified"
				to="/userpreferences"
				title="User Preferences"
				class="preferences green"
				@click="showRegisterUserComponent(false, false)"
				>Preferences
			</RouterLink>
		</div>
		<div v-else>
			<button class="btn" type="button" @click="loginRequest(true)">Login</button>
			<span @click="showRegisterUserComponent(false, true)">New User? <br /><span class="link">Click to register</span>.</span>
		</div>
	</div>

	<Transition name="fade">
		<div
			id="login"
			class="input-heading"
			:class="appState.isLoggedOn ? 'logged-on' : ''"
			v-if="!appState?.isLoggedOn && loginShow"
			@mousedown="handleClick($event)"
		>
			<form class="input-section" :class="isMobile ? 'mobile' : ''">
				<div id="form-header">
					<h1>Chris Hardwick's SPA</h1>
					<h2>Welcome</h2>
				</div>
				<h2>🔑 Login to continue</h2>
				<div class="inputs">
					<label for="username">User Name</label>
					<input
						id="username"
						type="text"
						name="username"
						v-model="userName"
						placeholder="User Name"
						autocomplete="username"
						onfocus="this.select()"
					/>
					<label for="password">Password</label>
					<input id="password" type="password" name="password" v-model="password" placeholder="Password" autocomplete="current-password" />
				</div>
				<div class="login-buttons">
					<button class="btn login-btn" type="button" @click="login()">Login</button>
					<button class="btn" type="button" @click="loginRequest(false)">Cancel</button>
				</div>
				<span @click="showRegisterUserComponent(false, true)">New User? <span class="link">Click to register</span>.</span>
			</form>
		</div>
	</Transition>

	<div id="dialog-container">
		<dialog id="confirmDialog">
			<div>
				<h2>Are you sure you want to logout?</h2>
				<div class="dialog-buttons">
					<button class="btn" @click="logout()">Confirm</button>
					<button class="btn cancel" @click="dialog.close()">Cancel</button>
				</div>
			</div>
		</dialog>
	</div>
</template>

<script>
import { provide, inject } from "vue";
import router from "@/router";
import { useWindowEvent } from "@/composables/useCommonEvents.js";
import { tokenInterceptFetch } from "@/dependencies/csh-libs.js";

const user = import.meta.env.VITE_APP_GUEST_USER;
const password = import.meta.env.VITE_APP_GUEST_PASS;
const guestUser = {
	userName: user,
	password: password,
};

export default {
	name: "Login",
	props: {
		appState: Object,
		isMobile: Boolean,
		loginShow: Boolean,
		forceLogoutEvent: Object,
	},
	data() {
		return {
			baseUrl: inject("baseUrl"),
			mobileDropdownEvent: inject("mobileDropdownEvent"),
			forceLogout: inject("forceLogout"),
			updateAppState: inject("updateAppState"),
			initialSetup: inject("initialSetup"),
			updateStatus: inject("sendUpdateStatus"),
			showHideLoader: inject("showHideLoader"),
			loginShowEvent: inject("loginShow"),
			registerUser: inject("registerUser"),
			appNotify: Object.assign({}, this.appNotify),
			accessToken: "",
			accessTokenExpiration: "",
			refreshToken: "",
			sitePermissions: {},
			userName: "",
			password: "",
			userId: "",
			dialog: null,
		};
	},
	watch: {
		userName() {
			if (this.userName === guestUser.userName) {
				this.password = guestUser.password;
				this.login();
			}
		},
		forceLogoutEvent: {
			handler(res) {
				if (res?.forced) {
					this.updateStatus(res);
					this.logout(true);
				}
			},
			deep: true,
		},
	},
	methods: {
		loginRequest(bool) {
			this.loginShowEvent(bool);
			this.registerUser(false);
			this.mobileDropdownEvent(true);
		},
		showRegisterUserComponent(login = false, register = false) {
			this.loginRequest(login);
			this.registerUser(register);
		},
		async login() {
			this.showHideLoader(true);
			try {
				let body = {
					userName: this.userName,
					password: this.password,
				};

				if (!this.userName || !this.password) {
					this.appNotify.message = "Please provide a user name and password.";
					this.appNotify.success = false;
					this.updateStatus(this.appNotify);
					return this.appNotify;
				}

				let headerObj = new Headers();
				headerObj.append("Content-Type", "application/json; charset=utf-8");
				let requestUrl = new URL("/api/auth/login", this.baseUrl);

				let request = new Request(requestUrl.toString(), {
					method: "POST",
					headers: headerObj,
					body: JSON.stringify(body),
				});

				let response = await fetch(request);
				const dataObj = await response.json();

				if (dataObj?.code === 403) {
					this.updateStatus(dataObj);
					this.logout();
				}

				if (dataObj?.success) {
					let updateAppState = this.appState;
					updateAppState.accessToken = dataObj.authorization.accessToken;
					updateAppState.accessTokenExpiration = dataObj.authorization.accessTokenExpiration;
					updateAppState.refreshToken = dataObj.authorization.refreshToken;
					updateAppState.userName = this.userName;
					updateAppState.user = dataObj.authorization.user;
					updateAppState.permissions = dataObj.authorization.user.permissions;
					updateAppState.isLoggedOn = true;
					this.updateAppState(updateAppState);

					this.appNotify.code = 200;
					this.appNotify.message = "Login Success";
					this.appNotify.success = true;
					this.forceLogout({});
					this.loginRequest(false);
					router.push(this.$route.path || "/");
				} else {
					this.appNotify.code = dataObj.code;
					this.appNotify.message = dataObj.message;
					this.appNotify.success = dataObj.success;
				}

				this.updateStatus(this.appNotify);
			} catch (e) {
				console.error(e);
			} finally {
				this.showHideLoader(false);
			}
		},
		openConfirmDialog() {
			this.mobileDropdownEvent(true);
			this.dialog.showModal();
		},
		async logout(forced = false) {
			this.showHideLoader(true);

			try {
				this.dialog.close();

				if (!forced) {
					let headerObj = new Headers();
					headerObj.append("Content-Type", "application/json; charset=utf-8");
					headerObj.append("Authorization", `Bearer ${this.appState.accessToken}`);

					let requestUrl = new URL("/api/auth/logout", this.baseUrl);
					let request = new Request(requestUrl.toString(), {
						method: "POST",
						headers: headerObj,
					});

					await tokenInterceptFetch(request);
				}
			} catch (err) {
				console.error("Logout error:", err);
			} finally {
				this.updateAppState({});
				this.initialSetup();
				localStorage.clear();
				this.showHideLoader(false);
				router.push("/");
			}
		},
		handleClick(event) {
			if (event.target.id === "login") this.loginShowEvent(false);
		},
	},
	mounted() {
		this.dialog = document.getElementById("confirmDialog");
	},
	created() {
		provide("forceLogout", this.logout);
		useWindowEvent("keydown", (e) => {
			if (e.key === "Escape") this.loginShowEvent(false);
		});
	},
};
</script>

<style scoped>
.login-status,
#login {
	color: var(--vt-c-text-dark-2);
	font-size: 18px;
}

h2 {
	text-align: center;
}

.preferences {
	text-transform: uppercase;
}

#dialog-container dialog {
	margin: auto;
	padding: 30px;
	color: #bda5af;
	background-color: #313b64;
	border-radius: 12px;
	border-width: 1px;
}

::backdrop {
	background-color: rgb(0 0 0 / 60%);
	-webkit-backdrop-filter: blur(10px);
	backdrop-filter: blur(10px);
}

.dialog-buttons {
	display: flex;
	justify-content: space-evenly;
	margin: 30px auto 0;
}

.login-buttons {
	display: flex;
	justify-content: space-between;
	width: 9em;
	align-items: baseline;
}

.cancel {
	background-color: #3f445f;
}

.err,
.unverified {
	border: 2px #f00 solid;
}

#login {
	position: fixed;
	display: grid;
	align-items: center;
	width: 100%;
	top: 0;
	right: 0;
	bottom: 45px;
	left: 0;
	background-color: rgb(0 0 0 / 80%);
	z-index: 10000;
}

#login input,
#login textarea,
#login select {
	color: #ddd;
	background-color: #435189;
}

#login ::placeholder {
	color: rgb(255 255 255 / 50%);
}

.login-btn {
	margin-top: 15px !important;
}

@supports (-webkit-backdrop-filter: none) or (backdrop-filter: none) {
	#login {
		background-color: unset;
		-webkit-backdrop-filter: blur(10px);
		backdrop-filter: blur(10px);
	}
}

#login.logged-on {
	background-color: unset;
	-webkit-backdrop-filter: unset;
	backdrop-filter: unset;
}

.input-section {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 90%;
	max-width: 30em;
	padding: 30px 30px 45px;
	margin: 30px auto;
	background: rgb(49 59 100 / 90%);
	border-radius: 12px;
	box-shadow: inset -1px -1px 15px 1px rgb(13 28 37 / 50%);
	overflow: hidden auto;
}

.input-section.mobile {
	max-height: calc(100vh - 150px);
}

.uiDarkMode .input-section[data-v-3bd1a200] {
	background: rgb(49 59 100 / 70%);
}

.input-section > * {
	margin: 15px 15px 0;
}

.login-status > div {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	position: fixed;
	top: 0;
	right: 0;
	padding: 5px 10px;
	font-size: 0.625em;
	background-color: #32373f;
	border-radius: 0 0 0 12px;
	border: 1px #5b88c0 solid;
	z-index: 100000;
}

.login-status button {
	user-select: none;
	margin: 8px auto;
	padding: 5px;
}

.inputs {
	text-align: left;
	display: flex;
	flex-direction: column;
}

#username {
	margin-bottom: 15px;
}

#delete-button {
	font-size: 1.25em;
}

#form-header {
	background-color: hsl(228 34% 40% / 1);
	position: relative;
	text-align: center;
	left: 0;
	width: calc(100% + 62px);
	top: -46px;
	padding: 15px;
	color: #ddd;
	box-shadow: 0px 2px 3px rgb(0 0 0 / 70%);
	border-bottom: 1px #fff solid;
}

@media (max-width: 767px) {
	#login {
		top: 90px;
	}
}

@media (min-width: 768px) {
	.input-section {
		width: unset;
	}
}
</style>
