<template>
	<div id="tech-stack">
		<h2 class="julius-sans h2-flex">
			<span>Core Tech Stack</span>
			<span>
				<i class="icon devicon-javascript-plain" title="JavaScript"></i>
				<i class="icon devicon-typescript-plain" title="TypeScript"></i>
				<img class="icon logo" src="https://cdn.hardwick.design/svg/vue-logo.svg" title="Vue 3" alt="Vue 3 Logo" />
				<i class="icon devicon-react-original" title="React"></i>
				<i class="icon devicon-html5-plain" title="HTML5"></i>
				<i class="icon devicon-css3-plain" title="CSS3"></i>
			</span>
		</h2>
		<hr />
		<div class="ul-grid">
			<div>
				<div class="card">
					<h4>Frontend Ecosystem</h4>
					<ul>
						<li>Vue 3</li>
						<li>React</li>
						<li>TypeScript</li>
						<li>JavaScript (ES6+)</li>
						<li>HTML5 / CSS3</li>
					</ul>
				</div>
			</div>
			<div>
				<div class="card">
					<h4>Backend &amp; Databases</h4>
					<ul>
						<li>Node.js / Express.js</li>
						<li>RESTful APIs</li>
						<li>Relational Databases</li>
						<li>MySQL</li>
					</ul>
				</div>
			</div>
			<div>
				<div class="card">
					<h4>UI &amp; Styling</h4>
					<ul>
						<li>Responsive Design</li>
						<li>WCAG Accessibility</li>
						<li>CSS3</li>
						<li>Tailwind CSS</li>
					</ul>
				</div>
			</div>
			<div>
				<div class="card">
					<h4>Tools &amp; Architecture</h4>
					<ul>
						<li>Single Page Applications (SPAs)</li>
						<li>Role-Based Access Control (RBAC)</li>
						<li>State Management</li>
					</ul>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
#tech-stack {
	margin-bottom: 1.5em;
}

h2 {
	font-size: 1.75em;
	font-weight: bold;
	text-align: center;
	margin: 1em auto 0.5em;
}

.h2-flex {
	display: flex;
	flex-flow: row wrap;
	width: fit-content;
}

h2 span {
	display: block;
	margin: auto;
	padding: 0 0.5em;
	font-size: inherit;
	font-weight: inherit;
}

h4 {
	font-weight: bold;
	text-transform: uppercase;
}

.ul-grid {
	display: grid;
	gap: 1em;
	justify-items: center;
	margin: auto;
	/* width: fit-content; */
	width: 100%;
}

.ul-grid > div {
	width: 100%;
	height: 100%;
}

.card {
	height: 100%;
	padding: 1.2em;
	background-color: aliceblue;
	border-radius: 12px;
	border: 1px rgb(191 191 191 / 75%) solid;
}

.uiDarkMode .card {
	background-color: #1c2138;
}

.icon {
	margin: 0 0.25em;
}

.devicon-react-original {
	font-size: 1.08em;
}

img.logo {
	filter: grayscale(1);
	height: 0.94em;
	user-select: none;
}

/* hr {
	margin-bottom: 1em;
} */

@media (min-width: 768px) {
	.ul-grid {
		grid-template-columns: repeat(2, 1fr);
		max-width: 720px;
		margin-inline: auto;
	}
}

@media (min-width: 1200px) {
	.ul-grid {
		grid-template-columns: repeat(4, 1fr);
		max-width: none;
	}
}
</style>
