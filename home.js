// The home page's trailer: the pause and sound buttons. The video plays without this script (silent, looping);
// the script only shows the two buttons and makes them work. It stores nothing and sends nothing.
(function () {
	"use strict";
	var video = document.querySelector(".hero-video");
	var controls = document.querySelector(".hero-controls");
	if (!video || !controls) {
		return;
	}
	var play = controls.querySelector('[data-act="play"]');
	var sound = controls.querySelector('[data-act="sound"]');
	var stopped = false;   // The reader paused it: scrolling back to it must not start it again

	function show() {
		var playing = !video.paused;
		var audible = !video.muted;
		controls.classList.toggle("is-paused", !playing);
		controls.classList.toggle("is-muted", !audible);
		play.setAttribute("aria-label", play.getAttribute(playing ? "data-on" : "data-off"));
		play.title = play.getAttribute("aria-label");
		sound.setAttribute("aria-label", sound.getAttribute(audible ? "data-on" : "data-off"));
		sound.title = sound.getAttribute("aria-label");
	}

	function start() {
		var began = video.play();
		if (began && began.catch) {
			began.catch(function () {});   // Refused by the browser: the buttons show it as paused
		}
	}

	play.addEventListener("click", function () {
		stopped = !video.paused;
		if (video.paused) {
			start();
		} else {
			video.pause();
		}
	});
	sound.addEventListener("click", function () {
		video.muted = !video.muted;
		if (!video.muted && video.paused) {
			stopped = false;
			start();
		}
	});
	["play", "pause", "volumechange"].forEach(function (name) {
		video.addEventListener(name, show);
	});

	// A reader who asked their system for less motion gets the still picture and a play button.
	if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		video.removeAttribute("autoplay");
		video.pause();
		stopped = true;
	}

	// Out of sight, the video rests (and its sound with it); back in sight it goes on, unless the reader paused it.
	if ("IntersectionObserver" in window) {
		new IntersectionObserver(function (entries) {
			if (entries[0].isIntersecting) {
				if (!stopped && video.paused) {
					start();
				}
			} else if (!video.paused) {
				video.pause();
			}
		}, { threshold: 0.15 }).observe(video);
	}

	controls.hidden = false;
	show();
})();
