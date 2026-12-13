<script setup>
import { sendAnalyticsEvent } from "@/dependencies/csh-libs.js";
import urls from "@/dependencies/commonUrls.json";
</script>

<template>
	<div id="skills-list" class="stroke">
		<ul>
			<li><strong>10+ Years Experience</strong> — Front-end architecture, interactive web apps &amp; UI/UX design</li>
			<li><strong>Complex Web Applications</strong> — Real-time dashboards, data workflows &amp; role-based UIs</li>
			<li><strong>Modern Full-Stack</strong> — End-to-end development across Vue 3, React, TypeScript &amp; Node.js</li>
		</ul>
		<div class="btn-link-container">
			<div>
				<a
					class="btn acrobat-icon"
					href="/pdf/ChrisHardwickResume2026-12nc.pdf"
					title="Download Chris Hardwick Resume PDF"
					download="ChrisHardwickResume2026.pdf"
					@click="sendAnalyticsEvent('download', 'resume_link')"
				>
					Download Resume (PDF)
				</a>
			</div>
			<div>
				<a
					class="btn linkedin linkedin-icon"
					:href="urls.linkedin.url"
					:title="urls.linkedin.title"
					target="_blank"
					@click="sendAnalyticsEvent('linkedin', 'linkedin_link')"
					>{{ urls.linkedin.text }}
				</a>
			</div>
		</div>
	</div>
</template>

<style scoped>
#skills-list {
	display: flex;
	flex-direction: column;
	/* justify-content: space-around; */
	align-items: center;
	margin: 30px auto;
	font-size: 1.4rem;
	width: 50%;
	padding: 0 30px;
	color: rgb(25 25 25);
}

ul {
	margin-bottom: 1em;
}

.uiDarkMode #skills-list {
	color: inherit;
}

.mobile #skills-list {
	width: 100%;
}

.mobile-hide {
	display: none;
}

.btn-link-container {
	display: flex;
	flex-flow: row wrap;
	justify-content: space-evenly;
	width: 100%;
}

.btn-link-container > div {
	margin: 0 0.5rem 1rem;

	@media (min-width: 1445px) {
		margin: 0 0.5rem;
	}
}

.linkedin,
.acrobat-icon {
	display: inline-block;
	position: relative;
	right: 0;
	padding: 3px 15px 2px;
	border: 1px #000 solid;
	box-shadow: 1px 1px 0px #000;
}

.mobile .btn.acrobat-icon,
.mobile .btn.linkedin-icon {
	padding-right: 15px;
	text-align: center;
	margin: 15px 5px;
}

.mobile .btn.acrobat-icon::after,
.mobile .btn.linkedin-icon::after {
	display: none;
}

@media (max-width: 767px) {
	#skills-list {
		padding: 0;
	}
}

@media (min-width: 768px) {
	.btn.acrobat-icon,
	.btn.linkedin-icon {
		padding-right: 3rem;
	}

	.acrobat-icon::after,
	.linkedin-icon::after {
		content: "";
		top: 0.5rem;
		right: 0.8rem;
		width: 1.5rem;
		height: 1.5rem;
	}
}

@media (min-width: 992px) {
}

@media (min-width: 1200px) {
	.mobile-hide {
		display: list-item;
	}

	.mobile-show {
		display: none;
	}
}
</style>
