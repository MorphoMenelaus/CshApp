<template>
	<ul id="cover-bullets">
		<li>
			<strong>Development Versatility:</strong> Offering 15+ years of cross-functional tech experience, spanning from early Software QA at both Apple and
			Autodesk to designing and building complex, data-driven single-page applications.
		</li>
		<li>
			<strong>Hybrid Design & Architecture:</strong> Blends an extensive background in graphic design and mobile-first intrinsic layout
			(CSS&nbsp;Grid/Flexbox, container queries) with strict engineering practices, to ensure pixel-perfect delivery without compromising backend API
			efficiency.
		</li>
		<li>
			<strong>Modern UI Architecture:</strong> Demonstrated production proficiency in leveraging component lifecycle and state management into
			multi-tenant enterprise applications with robust role-based access control systems.
		</li>
	</ul>
</template>

<style scoped>
#cover-bullets {
	/* margin-top: 1em; */
}

h2 {
	text-align: center;
	font-size: 1.5em;
	font-weight: bold;
}

strong {
	font-size: 130%;
	font-weight: bold;
}

li {
	margin-top: 1em;
	/* margin-bottom: 1em; */
}

li::marker {
	display: inline-block;
	transform: translateY(-3px);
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
