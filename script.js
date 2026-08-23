console.log('lets write javascript')
let currentSong = new Audio();
let songs;

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "Invalid input"
    }

    const minutes = Math.floor(seconds / 60);
    const remainingseconds = Math.floor(seconds % 60);

    const formatedminutes = String(minutes).padStart(2, '0');
    const formatedseconds = String(remainingseconds).padStart(2, '0');

    return `${formatedminutes}:${formatedseconds}`;


}


async function getsongs() {
    let a = await fetch("/songs")
    let response = await a.text();
    console.log(response)
    let div = document.createElement("div")
    div.innerHTML = response;
    let as = div.getElementsByTagName("a")
    let songs = []
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            const normalized = decodeURIComponent(element.href).split("/songs/")[1] || "";
            songs.push(normalized.replace(/^\/+/, ""));
        }

    } return songs
}
/**
 * Dynamically displays song cards inside the grid layout
 * @param {Array} songs - Array of raw song file paths/names
 */
function displaySongCards(songs) {
    let cardContainer = document.querySelector(".cardcontainer");
    cardContainer.innerHTML = "";

    for (const song of songs) {
        const normalizedSong = String(song || "").replace(/^\/+/, "");
        let cleanTitle = decodeURIComponent(normalizedSong).replaceAll("%5C", " ");
        let coverImg = "music.png";

        cardContainer.innerHTML += `
            <div class="card" data-track="${normalizedSong.trim()}">
                <img src="${coverImg}" alt="Cover Artwork">
                <h2>${cleanTitle}</h2>
                <p>Local Track</p>
                <img class="play" src="play.svg" alt="Play Button">
            </div>
        `;
    }

    // 4. Add Event Listeners directly to the generated card elements
    Array.from(cardContainer.getElementsByClassName("card")).forEach(card => {
        card.addEventListener("click", () => {
            let trackName = card.getAttribute("data-track");
            console.log("Playing track from grid card:", trackName);
            
            // Fires your existing core playback system
            playMusic(trackName); 
        });
    });
}

const playMusic = (track, pause = false) => {
    const cleanTrack = String(track || "").replace(/^\/+/, "").replace(/^songs\//i, "");
    currentSong.src = "/songs/" + cleanTrack;
    if (!pause) {
        currentSong.play()
        play.src = "pause.png"
    }

    let cleanTitle = decodeURIComponent(cleanTrack).replaceAll("%5C", " ");
    document.querySelector(".songinfo").innerHTML = cleanTitle

    document.querySelector(".songtime").innerHTML = "00 / 00"
}
async function main() {

    songs = await getsongs("songs/ncs");
    console.log(songs);
    playMusic(songs[0], true)

    let songUL = document.querySelector(".songlist").getElementsByTagName("ul")[0];
  displaySongCards(songs);
    for (const song of songs) {
        // Create a clean title for display purposes ONLY
        let cleanTitle = decodeURIComponent(song).replaceAll("%5C", " ");

        // Store the raw filename inside a custom data-track attribute
        songUL.innerHTML += `<li data-track="${song.trim()}"> 
            <img src="music.png" alt="" width="20px ">
            <div class="info">
                <div>${cleanTitle}</div>
                <div>from the Earth</div>
            </div>
            <div class="playnow">
                <span>play now</span>
                <img src="play.svg" alt="" width="30px">
            </div>
        </li>`;
    }

    // Play music using the raw, unaltered data attribute
    Array.from(document.querySelector(".songlist").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", () => {
            let trackName = e.getAttribute("data-track");
            console.log("Playing track:", trackName);
            playMusic(trackName);
        });
    });
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "pause.png"

        }
        else {
            currentSong.pause()
            play.src = "play.svg"
        }
    })
    currentSong.addEventListener("timeupdate", () => {
        console.log(currentSong.currentTime, currentSong.duration)
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)}/${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })


    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"
    })

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%"
    })

    // Previous Button Listener
    previous.addEventListener("click", () => {
        console.log("previous clicked");

        const currentTrack = decodeURIComponent((currentSong.src.split("/songs/")[1] || "")).replace(/^\/+/, "");
        const index = songs.findIndex(song => decodeURIComponent(song) === currentTrack || song === currentTrack);

        if (index > 0) {
            playMusic(songs[index - 1]);
        }
    });

    // Next Button Listener
    next.addEventListener("click", () => {
        console.log("next clicked");

        const currentTrack = decodeURIComponent((currentSong.src.split("/songs/")[1] || "")).replace(/^\/+/, "");
        const index = songs.findIndex(song => decodeURIComponent(song) === currentTrack || song === currentTrack);

        if (index >= 0 && (index + 1) < songs.length) {
            playMusic(songs[index + 1]);
        }
    });
        // Add volume slider functionality inside main()
    document.querySelector(".volume-slider").addEventListener("input", (e) => {
        // Audio volume ranges from 0.0 to 1.0 in JavaScript
        currentSong.volume = parseInt(e.target.value) / 100;
        
        // Optional: Change icon to mute if volume is 0
        let volumeImg = document.querySelector(".volume img");
        if (currentSong.volume === 0) {
            volumeImg.src = "mute.png"; // Ensure you have a mute icon if used
        } else {
            volumeImg.src = "volume (2).png";
        }
    });


}


main()