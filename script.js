document.getElementById("actualYear").textContent = new Date().getFullYear();

var textAreaInput = document.getElementById('text');
var pitch = document.getElementById('pitch');
var speed = document.getElementById('rate');
var volume = document.getElementById('volume');
var voiceDropdown = document.getElementById('voice');
var presetSelect = document.getElementById('presetSelect');
var saveBtn = document.getElementById('savePreset');
var deleteBtn = document.getElementById('deletePreset');

let presets = JSON.parse(localStorage.getItem('presets')) || {};

const range = document.querySelectorAll('.range-style');

function updateGradient(slider) {
  const value = parseFloat(slider.value);
  const min = parseFloat(slider.min);
  const max = parseFloat(slider.max);
  const percentage = ((value - min) / (max - min)) * 100;

    slider.style.background = `linear-gradient(to right, #2C69FF, #ED0AC2 ${percentage}%, #35304C ${percentage}%)`;
}

function updateLabel(range) {
    updateGradient(range);

    const label = document.querySelector(`label[for="${range.id}"]`);
    if (!label) return;

    const valueSpan = label.querySelector('.value-label');
    if (!valueSpan) return;

    if (range.id === "rate") {
        valueSpan.textContent = `${range.value}x`;
    } else if (range.id === "volume") {
        valueSpan.textContent = `${range.value}%`;
    } else {
        valueSpan.textContent = range.value;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.range-style')
        .forEach((range) => {
            updateLabel(range);
            range.addEventListener('input', () => updateLabel(range));
        });
});

presetSelect.addEventListener('change', () => {
  const name = presetSelect.value;
  const preset = presets[name];
  if (!preset) return;

  pitch.value = preset.pitch;
  speed.value = preset.speed;
  volume.value = preset.volume;

  updateGradient(pitch);
  updateGradient(rate);
  updateGradient(volume);

  updateLabel(pitch);
  updateLabel(rate);
  updateLabel(volume);
});


function speak() {

  	 const textInput = document.getElementById('text').value.trim();

  	 if (textInput === "") {
  	  messageAlert();
  	  playNotificationAlert();
  	  speechSynthesis.cancel();
        return
    }
  	 if (speechSynthesis.speaking || speechSynthesis.pending) {
        speechSynthesis.cancel();
        stopBeat();
    }
    
     const utterance = new SpeechSynthesisUtterance(textInput);
     let voiceSelected = voices.find(v => v.name === voiceSelect.value);
     if (voiceSelected) {
     utterance.voice = voiceSelected;
    }

     utterance.pitch = parseFloat(document.getElementById("pitch").value);
     utterance.rate = parseFloat(document.getElementById("rate").value);
     utterance.volume = parseFloat(document.getElementById("volume").value);
    
     playNotification();
     messageStart();
   
    setTimeout(() => {
    speechSynthesis.speak(utterance);
  }, 500);

    utterance.onstart = () => {
    startBeat();
  };

    utterance.onend = () => {
    stopBeat();
  };
}

let voiceSelect = document.getElementById("voice");
let voices = [];

function loadVoices() {
  voices = speechSynthesis.getVoices();

  if (voiceSelect.options.length > 0) return;

  voices.forEach((voice) => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });

 const savedVoice = localStorage.getItem("voiceSelected");
  if (savedVoice && voices.some(v => v.name === savedVoice)) {
    voiceSelect.value = savedVoice;
  }

voiceSelect.addEventListener("change", () => {
  localStorage.setItem("voiceSelected", voiceSelect.value);
});
}

if (speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = loadVoices;
}

setTimeout(loadVoices, 50);

function playNotification() {
      const audio = document.getElementById("notification");
      audio.currentTime = 0; 
      audio.play().catch(error => {
        console.error("Error playing sound:", error);
      });
    }
  function playNotificationAlert() {
      const audio = document.getElementById("alert");
      audio.currentTime = 0; 
      audio.volume = 0.5; 
      audio.play().catch(error => {
        console.error("Error playing sound:", error);
      });
    }

     function messageStart() {
      const msg = document.getElementById("message");
      msg.classList.add("visible");
  
      setTimeout(() => {
        msg.classList.remove("visible");
      }, 450); 
    }

    function messageAlert() {
     const msgif = document.getElementById("messageAlert");
      msgif.classList.add("visible");

      setTimeout(() => {
        msgif.classList.remove("visible");
      }, 680); 
    }

const beatContainer = document.getElementById('beatContainer');
const colors = ['#F22082','#D003B4', '#7E03D0', '#4703D0', '#005AFF'];
const bars = [];
let interval;

for (let i = 0; i < 50; i++) {
  const bar = document.createElement('div');
  bar.classList.add('bar');
  bar.style.background = colors[i % colors.length];
  beatContainer.appendChild(bar);
  bars.push(bar);
}

function startBeat() {

  beatContainer.classList.add('active');

  interval = setInterval(() => {
    bars.forEach(bar => {
      const h = Math.floor(Math.random() * 100) + 10;
      const c = colors[Math.floor(Math.random() * colors.length)];
      bar.style.height = `${h}px`;
      bar.style.background = c;
    });
  }, 150);
}

function stopBeat() {
  clearInterval(interval);
  bars.forEach(bar => bar.style.height = '20px');
  beatContainer.classList.remove('active');
}

window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("text").value = "";
});

function updatePresetLabels() {
  presetSelect.innerHTML = '<option disabled selected>Select a Preset</option>';
  for (const key in presets) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = presets[key].label;
    presetSelect.appendChild(option);
  }
}

const MAX_PRESETS = 5;

saveBtn.addEventListener('click', function () {
  if (Object.keys(presets).length >= MAX_PRESETS) {
    alert(`You can only save up to ${MAX_PRESETS} presets. Please delete one before adding a new one.`);
    return;
  }

  let label = "";
  while (true) {
    label = prompt('Enter a name for this preset (Max 20 characters, No numbers, Max 4 words):');
    if (label === null) return;

    const trimmed = label.trim();
    const words = trimmed.split(/\s+/).filter(w => w !== "");
    const wordCount = words.length;
    const hasNumbers = words.some(w => /\d/.test(w));
    const charCount = trimmed.replace(/\s+/g, "").length;

    if (wordCount > 4) {
      alert('Too many words. Max 4 allowed.');
      continue;
    }

    if (hasNumbers) {
      alert('Numbers are not allowed.');
      continue;
    }

    if (charCount > 20) {
      alert('Too many characters. Max 20 allowed.');
      continue;
    }

    if (presets[trimmed]) {
      alert(`A preset named "${trimmed}" already exists. Please choose a different name.`);
      continue;
    }

    break;
  }

  const key = label.trim();

  presets[key] = {
    label: key,
    text: textAreaInput.value,
    pitch: pitch.value,
    speed: speed.value,
    volume: volume.value,
    voice: voiceDropdown.value
  };

  localStorage.setItem('presets', JSON.stringify(presets));
  updatePresetLabels();
  presetSelect.value = key;
  updateDeleteButtonState();
  alert('Preset saved as "' + key + '"');
});

presetSelect.addEventListener('change', function () {
  const key = presetSelect.value;
  if (!key || !presets[key]) {
    updateDeleteButtonState();
    return;
  }

  const config = presets[key];
  textAreaInput.value = config.text;
  pitch.value = config.pitch;
  speed.value = config.speed;
  volume.value = config.volume;
  voiceDropdown.value = config.voice;

  updateDeleteButtonState();
});

deleteBtn.addEventListener('click', function () {
  const key = presetSelect.value;
  if (!key || !presets[key]) return;

  delete presets[key];
  localStorage.setItem('presets', JSON.stringify(presets));
  updatePresetLabels();
  updateDeleteButtonState();
  alert('Preset deleted');
});


function updateDeleteButtonState() {
  const key = presetSelect.value;
  deleteBtn.disabled = !key || !presets[key];
}

window.addEventListener('DOMContentLoaded', function () {
  updatePresetLabels();
  updateDeleteButtonState();
});


function Onlydesktop() {
  const Itsmobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|Windows Phone/i.test(navigator.userAgent);

  if (Itsmobile) {
    document.body.innerHTML = `
      <div style="text-align:center; padding:50px; color:white; background:#191826; height:100vh; display:flex; flex-direction:column; justify-content:center;">
        <h1>🚫 Page not available on mobile devices</h1>
        <p>Please log in from a computer to view full content.</p>
      </div>
    `;
    document.body.style.overflow = "hidden";
  }
}

document.addEventListener("DOMContentLoaded", Onlydesktop);
