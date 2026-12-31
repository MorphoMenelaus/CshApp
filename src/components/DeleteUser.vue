<script setup>
import { ref, inject, onBeforeMount, onBeforeUnmount, reactive } from "vue";
import { addUserLog, tokenInterceptFetch } from "@/dependencies/csh-libs.js";
import { useWindowEvent } from "@/composables/useCommonEvents.js";
import { appNotify } from "@/dependencies/models.js";

const props = defineProps({
	appState: Object,
});

const baseUrl = inject("baseUrl");
const updateStatus = inject("sendUpdateStatus");
const showHideLoader = inject("showHideLoader");
const cancelDeleteUser = inject("cancelDeleteUser");
const closeChangePassword = inject("closeChangePassword");
const forceLogout = inject("forceLogout");
const password = ref(null);
const errState = ref(false);
const responseStatus = reactive(Object.assign({}, appNotify));

const deleteUser = async () => {
	errState.value = false;

	if (!password.value) {
		errState.value = true;
		responseStatus.message = "Password is required to delete an account";
		responseStatus.success = false;
		updateStatus(responseStatus);
		return;
	}

	showHideLoader(true);

	const body = {
		password: password.value,
	};

	let headerObj = new Headers();
	headerObj.append("Authorization", `Bearer ${props.appState.accessToken}`);
	headerObj.append("Content-Type", "application/json; charset=utf-8");
	let requestUrl = new URL("/api/users/delete", baseUrl);

	let request = new Request(requestUrl.toString(), {
		method: "POST",
		headers: headerObj,
		body: JSON.stringify(body),
	});

	try {
		const response = await tokenInterceptFetch(request);
		const data = await response.json();

		responseStatus.code = data?.code;
		responseStatus.success = data?.success;
		responseStatus.message = data?.success ? "Your account has been deleted." : data?.message;

		if (!data?.success) {
			errState.value = true;
			updateStatus(responseStatus);
			return;
		}

		if (data.success) {
			responseStatus.forced = true;
			forceLogout(responseStatus);
			addUserLog(props.appState, "User Deleted Account");
			errState.value = false;
		}
	} catch (error) {
		console.error("Error posting data:", error);
		responseStatus.code = 400;
		responseStatus.message = `Error deleting user: ${error}`;
		responseStatus.success = true;
		errState.value = true;
		updateStatus(responseStatus);
	} finally {
		showHideLoader(false);
	}
};

useWindowEvent("keydown", (e) => {
	if (e.key === "Escape") closeChangePassword();
});
</script>
<template>
	<div id="delete">
		<div class="wrapper">
			<h2>Delete Your Account?</h2>
			<p>WARNING!</p>
			<p>This action cannot be undone.</p>
			<form @submit.prevent="deleteUser" method="delete">
				<div class="input-group" :class="{ error: errState }">
					<label>Password Required to Delete</label><small v-if="errState">{{ responseStatus.message }}</small>
					<input
						v-model="password"
						id="password"
						label="Password"
						autocomplete="current-password"
						type="password"
						placeholder="Password required"
						title="Password required"
					/>
				</div>
				<div class="button-container">
					<button class="btn delete" @click="deleteUser()">Delete</button>
					<button class="btn" @click="cancelDeleteUser()">Cancel</button>
				</div>
			</form>
		</div>
	</div>
</template>

<style scoped>
h2 {
	text-align: center;
}

#delete {
	position: fixed;
	top: 0;
	right: 0;
	bottom: 0;
	left: 0;
	display: grid;
	align-items: center;
	justify-content: center;
	background-color: rgb(50 55 63 / 80%);
	-webkit-backdrop-filter: blur(10px);
	backdrop-filter: blur(10px);
	z-index: 4000;
}

.wrapper {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 30px;
	background-color: #b60000;
	color: #fff;
	font-weight: bold;
	border: 1px rgb(100 100 100) solid;
	border-radius: 8px;
	box-shadow:
		inset -6px -6px 20px 1px rgb(0 0 0 / 30%),
		inset 6px 6px 20px 1px rgb(0 0 0 / 30%);
}

.input-group {
	display: flex;
	flex-direction: column;
	margin-top: 1em;
	margin-bottom: 15px;
	padding: 0.5em 1em;
	background-color: #371a47;
	border-radius: 8px;
}

input#password {
	margin-top: 0.5em;
}

.button-container {
	display: flex;
	justify-content: center;
}

.button-container .btn {
	margin: 15px 15px 0;
}

.btn.delete {
	background-color: #000;
	color: #f00;
	font-size: 1em;
	font-weight: bold;
}

.error {
	border: 2px #ff0 solid;
}

.error small {
	text-align: center;
	color: #ff0;
}
</style>
