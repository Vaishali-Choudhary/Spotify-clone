let currentSong = new Audio();
let songs;
let currFolder;

const secondsToMinutes = (time)=>{
    if(isNaN(time) || time<0){
        return "00:00";
    }

    const minutes = String(Math.floor(time/60)).padStart(2,"0");
    const seconds = String(Math.floor(time%60)).padStart(2,"0");

    return `${minutes}:${seconds}`;
}

const playMusic = (track,pause = false)=>{
    // let audio = new Audio("/songs/" + track + ".mp3"); 
    currentSong.src = `/${currFolder}/` + track + ".mp3";
    if(!pause){
        currentSong.play();
        play.src = "./img/playerPause(32).png";
        play.alt = "pause";
    }
    document.querySelector(".songinfo").innerHTML = track;
    document.querySelector(".songtime").innerHTML = "00:00/00:00";
}

async function getSongs(folder){
    currFolder = folder
    let a = await fetch(`http://127.0.0.1:3000/${folder}/`)
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    songs = [];
    for(let index = 0; index<as.length; index++){
        const element = as[index];
        if(element.href.endsWith(".mp3")){
            songs.push(element.href.split(`/${folder}/`)[1].split(".mp")[0]);
        }
    }
    
    let songUl =  document.querySelector(".songList").getElementsByTagName("ul")[0];
    songUl.innerHTML = "";
    for(const song of songs){
        songUl.innerHTML = songUl.innerHTML + `<li><img src="./img/note.png" alt="" class="invert" height="32px" width="32px">
                            <div class="info">
                                <div>${song.replaceAll("%20"," ")}</div>
                                <div>Song Artist</div>
                            </div>
                            <div class="playnow">
                                <span>Play now</span>
                                <img src="./img/playerPlay(32).png" alt="" class="invert" height="22px">
                            </div>
                        </li>`;
    }

    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click",element=>{
            playMusic(e.querySelector(".info").firstElementChild.innerHTML);
        })
    });

    return songs;
}

async function displayAlbums(){
    let a = await fetch(`http://127.0.0.1:3000/songs/`)
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchor = div.getElementsByTagName("a");
    let cardContainer = document.querySelector(".cardContainer");
    let array = Array.from(anchor);
    for(let i=0; i<array.length; i++){
        let e = array[i];
        if(e.href.includes("/songs")){
            let folder = e.href.split("/").slice(-2)[0];
            let a = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`)
            let response = await a.json();
            cardContainer.innerHTML = cardContainer.innerHTML + `<div data-folder="${folder}" class="card">
                                            <div class="play">
                                                <img src="./img/play(32).png" alt="play" height="25px" width="25px">
                                            </div>
                                            <img src="./songs/${folder}/cover.jpeg" alt="lofi">
                                            <h2>${response.title}</h2>
                                            <p>${response.description}</p>
                                        </div>`
        }
    }

    Array.from(document.getElementsByClassName("card")).forEach(e=>{
        e.addEventListener("click",async item=>{
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`);
        })
    }) 
}
 
async function main(){
    await getSongs("songs/English");
    // console.log(songs);

    displayAlbums();

    play.addEventListener("click",()=>{
        if(!currentSong.src){
            let random = Math.floor(Math.random()*songs.length);
            song = songs[random].replaceAll("%20"," ");
            currentSong.src = `/${currFolder}/` + song + ".mp3";
            document.querySelector(".songinfo").innerHTML = song;
            document.querySelector(".songtime").innerHTML = "00:00/00:00";
        }
    })
    // let random = Math.floor(Math.random()*songs.length);
    // s = songs[random].replaceAll("%20"," ");
    // playMusic(s,true);

    play.addEventListener("click",()=>{
        if(currentSong.paused){
            currentSong.play();
            play.src = "./img/playerPause(32).png";
            play.alt = "pause";
        }
        else{
            currentSong.pause();
            play.src = "./img/playerPlay(32).png";
            play.alt = "pause";
        }
    })

    currentSong.addEventListener("timeupdate",()=>{
        document.querySelector(".songtime").innerHTML = `${secondsToMinutes(currentSong.currentTime)}/${secondsToMinutes(currentSong.duration)}`;
        document.querySelector(".circle").style.left = (currentSong.currentTime/currentSong.duration)*100 + "%";
        document.querySelector(".rectangle").style.width = (currentSong.currentTime/currentSong.duration)*100 + "%";
        if(currentSong.currentTime == currentSong.duration){
            let index = songs.indexOf(currentSong.src.split(`/${currFolder}/`)[1].split(".")[0]);
            let nextSong;
            if(index== songs.length - 1){
                nextSong = songs[0].replaceAll("%20"," ");
            }
            else{
                nextSong = songs[index + 1].replaceAll("%20"," ");
            }
            playMusic(nextSong);
        }
    })
    
    document.querySelector(".seekbar").addEventListener("click",e=>{
        let percent = (e.offsetX/e.target.getBoundingClientRect().width);
        document.querySelector(".circle").style.transition = "0.3s";
        document.querySelector(".circle").style.left = percent*100 + "%";
        document.querySelector(".rectangle").style.width = percent*100 + "%";
        currentSong.currentTime = currentSong.duration*percent;
        document.querySelector(".songtime").innerHTML = `${secondsToMinutes(currentSong.currentTime)}/${secondsToMinutes(currentSong.duration)}`;
    })

    document.querySelector(".hamburger").addEventListener("click",()=>{
        document.querySelector(".left").style.left = "0%";
    })

    document.querySelector(".close").addEventListener("click",()=>{
        document.querySelector(".left").style.left = "-120%";
    })

    previous.addEventListener("click",()=>{
        let index = songs.indexOf(currentSong.src.split(`/${currFolder}/`)[1].split(".")[0]);
        let prevSong;
        if(index==0){
            prevSong = songs[songs.length - 1].replaceAll("%20"," ");
        }
        else{
            prevSong = songs[index - 1].replaceAll("%20"," ");
        }
        playMusic(prevSong);
    })

    next.addEventListener("click",()=>{
        let index = songs.indexOf(currentSong.src.split(`/${currFolder}/`)[1].split(".")[0]);
        let nextSong;
        if(index== songs.length - 1){
            nextSong = songs[0].replaceAll("%20"," ");
        }
        else{
            nextSong = songs[index + 1].replaceAll("%20"," ");
        }
        playMusic(nextSong);
    })

    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change",(e)=>{
        currentSong.volume = parseInt(e.target.value)/100;
    })

    document.querySelector(".volume>img").addEventListener("click",e=>{
        if(e.target.src.includes("volume")){
            e.target.src = e.target.src.replace("volume","mute");
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        }
        else{
            e.target.src = e.target.src.replace("mute","volume");
            currentSong.volume = 0.1;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }
    })
}

main();