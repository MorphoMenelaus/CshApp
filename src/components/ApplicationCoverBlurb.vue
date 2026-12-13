<script setup></script>

<template>
	<div id="cover-blurb">
		<div id="profile-header">
			<img class="upskill-icon" src="https://cdn.hardwick.design/svg/upskill-icon.svg" alt="Upskill Icon" />
			<h2 class="julius-sans">Engineering Impact &amp; Recent Architecture</h2>
		</div>
		<p>
			I build high-performance, interactive web applications with clean, component-driven architecture across Vue 3, React, and TypeScript. Most recently,
			I&nbsp;engineered the data-driven frontend for a suite of four interconnected Single Page Applications at Makrö Gaming Studios — spanning
			user-facing portals to complex admin dashboards with role-based permissions. With 10+ years of experience blending graphic design and full-stack
			capabilities in Node.js and MySQL, I bridge the gap between intuitive UI and scalable server-side logic.
		</p>
	</div>
</template>

<style scoped>
#profile-header {
	display: flex;
	align-items: center;
	justify-content: center;
}

.upskill-icon {
	width: 2.5em;
	height: 2.5em;
	margin: 0 0.5em 0.5em 2px;
	filter: invert(0.2);
}

.uiDarkMode .upskill-icon {
	filter: invert(0.7);
}

h2 {
	text-align: center;
	font-size: 1.5em;
	font-weight: bold;
}

p {
	margin: 15px auto;
	/* text-indent: 1.5em; */
}

.uiDarkMode #cover-blurb > h2 {
	font-weight: normal;
}

@media (min-width: 768px) {
	h2 {
		font-size: 1.75em;
	}
}

@media (min-width: 992px) {
	h2 {
		font-size: 2em;
	}
}
</style>
