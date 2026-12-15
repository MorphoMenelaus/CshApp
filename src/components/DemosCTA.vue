<template>
	<div id="demos">
		<h2 class="julius-sans">Live Interactive Demos</h2>
		<hr />
		<div class="ul-grid">
			<div>
				<RouterLink class="card" to="/chartjs" title="ChartJS Graphing Library | Weather, Stocks">
					<h3>ChartJS Data Visualizations</h3>
					<p>Interactive multi-axis weather and FRED® economic time-series dashboards powered by live REST APIs</p>
					<h4 class="pill-button">Launch ChartJS Demos →</h4>
				</RouterLink>
			</div>
			<div>
				<RouterLink class="card" to="/movie-database" title="Movie Library | Database Management">
					<h3>Movie DB Explorer</h3>
					<p>Searchable media catalog demonstrating asynchronous API queries, filtering, sorting, and responsive grid architecture.</p>
					<h4 class="pill-button">Explore Movie DB →</h4>
				</RouterLink>
			</div>
		</div>
	</div>
</template>

<style scoped>
#demos {
	margin-bottom: 1.5em;
}

h2 {
	font-size: 1.8em;
	font-weight: bold;
	text-align: center;
	/* margin: 1em auto 0.5em; */
}

h3 {
	font-size: 1.1em;
	font-weight: bold;
	text-transform: uppercase;
}

h4 {
	font-size: 1.2em;
	font-weight: bold;
}

.pill-button {
	background: #5a87bf;
	color: #fff;
	width: fit-content;
	padding: 0 1em;
	margin-top: 0.5em;
	border-radius: 1em;
}

.ul-grid {
	display: grid;
	gap: 1em;
	justify-items: center;
	margin: auto;
	width: fit-content;
}

.ul-grid > div {
	width: 100%;
	height: 100%;
}

.card {
	height: 100%;
	/* max-width: 520px; */
	padding: 2em;
	color: var(--vt-c-text-light-3);
	background-color: aliceblue;
	border-radius: 12px;
	border: 1px rgb(191 191 191 / 75%) solid;
	text-decoration: none;
	display: block;
	transition:
		transform 0.2s,
		box-shadow 0.2s,
		border-color 0.2s;
	box-shadow: 0px 0px 0px rgb(0 0 0 / 0%);
}

.uiDarkMode .card {
	color: var(--vt-c-text-dark-2);
	background-color: #1c2138;
}

.card:hover,
.card:focus-visible {
	box-shadow: 0px 1px 6px 2px rgb(68 0 255 / 40%);
	border-color: #fff;

	@media (prefers-reduced-motion: no-preference) {
		transform: scale(1.01);
	}
}

.uiDarkMode .card:hover,
.uiDarkMode .card:focus-visible {
	box-shadow: 0px 1px 6px 2px rgb(68 0 255 / 80%);
	background-color: #1c2138;
}

@media (min-width: 1024px) {
	.ul-grid {
		grid-template-columns: repeat(2, 1fr);
	}
}
</style>
