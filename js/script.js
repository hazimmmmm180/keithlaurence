// script.js - JavaScript is used for 3 things:
//   1) the current date and time
//   2) the music bar, which is the SAME on all 5 pages and keeps playing when you change page
//   3) the video card on the Gallery page (shows a placeholder until the video file exists)

// ===== MUSIC SETTINGS: change the song here (one place for all 5 pages) =====
var SONG_TITLE = "My Way";
var SONG_FILE  = "music/MyWay.mp3";


// ---------------------------------------------------------------
// 1) CLOCK
// ---------------------------------------------------------------
function updateClock() {
  var now = new Date();                       // get the date and time right now

  // show the time, for example 3:45:10 PM
  document.getElementById("time").textContent = now.toLocaleTimeString();

  // show the date, for example Tuesday, 24 November 2026
  document.getElementById("date").textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

updateClock();                    // run once when the page opens
setInterval(updateClock, 1000);   // then run again every 1 second


// ---------------------------------------------------------------
// 2) MUSIC (same bar on every page, remembers where the song was)
// ---------------------------------------------------------------
(function () {
  // build the music bar and put it at the bottom of the page
  var bar = document.createElement("div");
  bar.className = "music-bar";

  var label = document.createElement("span");
  label.textContent = "🎵 " + SONG_TITLE;

  var audio = document.createElement("audio");
  audio.controls = true;
  audio.loop = true;              // the song repeats, so the music never stops by itself
  audio.src = SONG_FILE;

  bar.appendChild(label);
  bar.appendChild(audio);
  document.body.appendChild(bar);

  var KEY = "musicState";         // the browser remembers the song only while this tab is open
  var leaving = false;            // true while the page is closing

  // save: song position, playing or paused, and volume
  function save() {
    if (leaving) { return; }
    try {
      sessionStorage.setItem(KEY, JSON.stringify({
        file: SONG_FILE,
        time: audio.currentTime,
        playing: !audio.paused,
        volume: audio.volume
      }));
    } catch (e) {}
  }

  // load: continue the song from the page before
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}

  if (saved && saved.file === SONG_FILE) {
    audio.volume = saved.volume;
    audio.addEventListener("loadedmetadata", function () {
      audio.currentTime = saved.time || 0;
    }, { once: true });

    if (saved.playing) {
      audio.play().catch(function () {
        // some browsers block automatic play: the music starts on the first click
        document.addEventListener("click", function () { audio.play(); }, { once: true });
      });
    }
  }

  audio.addEventListener("timeupdate", save);
  audio.addEventListener("play", save);
  audio.addEventListener("pause", save);
  audio.addEventListener("volumechange", save);

  // save one last time when moving to another page, then stop saving
  window.addEventListener("pagehide", function () { save(); leaving = true; });
})();


// ---------------------------------------------------------------
// 3) VIDEO (Gallery page): show the placeholder until the video file is found
// ---------------------------------------------------------------
document.querySelectorAll(".video-frame").forEach(function (frame) {
  var video = frame.querySelector("video");
  function ready() { frame.classList.remove("empty"); }   // the video exists: show the player
  video.addEventListener("loadedmetadata", ready);
  if (video.readyState >= 1) { ready(); }
});
