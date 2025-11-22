// --- DOM Elements ---
const timeDisplay = document.getElementById('time-display');
const startStopBtn = document.getElementById('start-stop-btn');
const resetBtn = document.getElementById('reset-btn');
const progressSquare = document.getElementById('square-progress'); 
const quoteDisplay = document.getElementById('quote-display'); 
const body = document.body;
const timerModeButtons = document.querySelectorAll('.timer-modes button');

// NEW: Audio Elements for Background Music
const pomodoroAudio = document.getElementById('audio-pomodoro');
const natureAudio = document.getElementById('audio-nature');
const libraryAudio = document.getElementById('audio-library');
const fireplaceAudio = document.getElementById('audio-fireplace');
const cafeAudio = document.getElementById('audio-cafe');
const oceanAudio = document.getElementById('audio-ocean');
const animeAudio = document.getElementById('audio-anime');
const cottageAudio = document.getElementById('audio-cottage');
const alarmSound = document.getElementById('alarm-sound');

// Settings Modal Elements
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const closeDurationBtn = document.getElementById('close-duration-btn'); 
const pomodoroDurationInput = document.getElementById('pomodoro-duration');
const shortBreakDurationInput = document.getElementById('short-break-duration');
const longBreakDurationInput = document.getElementById('long-break-duration');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const totalFocusTimeDisplay = document.getElementById('total-focus-time');
const resetStatsBtn = document.getElementById('reset-stats-btn');

// Theme Modal Elements
const themeBtn = document.getElementById('theme-btn');
const themeModal = document.getElementById('theme-modal');
const closeThemeModalBtn = document.getElementById('close-theme-btn');
const themeOptions = document.querySelectorAll('#theme-modal .theme-option');

// To-Do Sidebar Elements
const todoBtn = document.getElementById('todo-btn');
const todoSidebar = document.getElementById('todo-sidebar'); 
const hideTodoBtn = document.getElementById('hide-todo-btn'); 
const newTaskInput = document.getElementById('new-task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');

// NEW: Focus Room Modal Elements
const focusRoomBtn = document.getElementById('focus-room-btn');
const focusRoomModal = document.getElementById('focus-room-modal');
const closeFocusRoomBtn = document.getElementById('close-focus-room-btn');
const onlineUsersList = document.getElementById('online-users-list');
const onlineCountDisplay = document.getElementById('online-count');

// --- Timer State and Variables ---
let isRunning = false;
let intervalId = null;
let totalSeconds = 1500; 
let timeRemaining = totalSeconds;
let currentMode = 'pomodoro';
let pomodoroCount = 0; 
let focusTimeSeconds=0;

const initialDurations = {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
};
let durations = { ...initialDurations }; 

const onlineUsers = [
    "The Insight Studio",
    "Scholar's Sanctuary",
    "The Progress Pavilion",
    "Knowledge Haven"
];

// --- Helper Functions ---

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const paddedMinutes = String(minutes).padStart(2, '0');
    const paddedSeconds = String(remainingSeconds).padStart(2, '0');
    return `${paddedMinutes}:${paddedSeconds}`;
}

function formatStatsTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
}


function updateDisplay() {
    timeDisplay.textContent = formatTime(timeRemaining);
    document.title = `${formatTime(timeRemaining)} - ${currentMode.toUpperCase()}`;
}

function updateProgress() {
    const percentage = (timeRemaining / totalSeconds) * 100;
    progressSquare.style.width = `${percentage}%`;
}

/**
 * NEW: Stops all background audio.
 */
function stopAllAudio() {
    [pomodoroAudio, natureAudio, libraryAudio, fireplaceAudio, cafeAudio, oceanAudio, animeAudio, cottageAudio].forEach(audio => {
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    });
}

/**
 * NEW: Plays the background audio for the selected theme.
 * @param {string} theme - The theme name.
 */
function playThemeAudio(theme) {
    stopAllAudio();
    
    let targetAudio = null;
    switch (theme) {
        case 'pomodoro':
            targetAudio = pomodoroAudio;
            break;
        case 'nature':
            targetAudio = natureAudio;
            break;
        case 'library':
            targetAudio = libraryAudio;
            break;
        case 'fireplace':
            targetAudio = fireplaceAudio;
            break;
        case 'cafe':
            targetAudio = cafeAudio;
            break;
        case 'ocean':
            targetAudio = oceanAudio;
            break;
        case 'anime':
            targetAudio = animeAudio;
            break;
        case 'cottage':
            targetAudio = cottageAudio;
            break;
        default:
            return; 
    }

    if (targetAudio) {
        targetAudio.volume = 0.4; // Set a low volume for background music
        // Autoplay may be blocked, so we use .catch() to handle the promise rejection silently
        targetAudio.play().catch(error => {
            console.log('Autoplay prevented or failed. User interaction may be required to start audio.', error);
        });
    }
}


function switchMode(mode, fromTimerEnd = false) {
    stopTimer();

    currentMode = mode;
    totalSeconds = durations[currentMode];
    timeRemaining = totalSeconds;

    timerModeButtons.forEach(btn => {
        btn.classList.remove('active');
    });

    const newActiveButton = document.getElementById(`${mode}-btn`);
    if (newActiveButton) {
        newActiveButton.classList.add('active');
    }

    if(currentMode === 'pomodoro') {
        const currentTheme=body.className.match(/theme-(\w+)/)?.[1] || 'pomodoro';
        playThemeAudio(currentTheme);       
    }else{
        stopAllAudio(); 
    }

    updateDisplay();
    updateProgress();
    startStopBtn.textContent = 'Start';
}

function handleTimerEnd() {
    stopTimer();

    if (alarmSound) {
        alarmSound.play().catch(e => console.error("Alarm playback failed:", e));
        
        // Stop the alarm sound after 3 seconds
        setTimeout(() => {
            alarmSound.pause();
            alarmSound.currentTime = 0;
        }, 3000); 
    }
    alert(`Time for a ${currentMode === 'pomodoro' ? 'break' : 'pomodoro'}!`);
    
    getRandomQuote(); 

    if (currentMode === 'pomodoro') {
        // Log the completed Pomodoro duration to stats
        logFocusTime(durations.pomodoro); 
        pomodoroCount++;
        if (pomodoroCount % 4 === 0) {
            switchMode('longBreak', true); 
        } else {
            switchMode('shortBreak', true); 
        }
    } else {
        switchMode('pomodoro', true);
    }
    // Re-start ambient audio for the new mode 
    playThemeAudio(currentMode); 
    mughliu
    if (currentMode === 'pomodoro') {
        logFocusTime(durations.pomodoro);
        pomodoroCount++;
        if (pomodoroCount % 4 === 0) {
            switchMode('longBreak', true); 
        } else {
            switchMode('shortBreak', true); 
        }
    } else {
        switchMode('pomodoro', true);
    }
    // NEW: Re-start audio for the new mode after timer ends
    playThemeAudio(currentMode); 
}

function startTimer() {
    if (isRunning) return; 
    isRunning = true;
    startStopBtn.textContent = 'Stop';
     

    intervalId = setInterval(() => {
        timeRemaining--;
        updateDisplay();
        updateProgress();

        if (timeRemaining <= 0) {
            handleTimerEnd();
        }
    }, 1000);
}

function stopTimer() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(intervalId);
    startStopBtn.textContent = 'Start';
}

function resetTimer() {
    stopTimer();
    timeRemaining = totalSeconds;
    updateDisplay();
    updateProgress();
    startStopBtn.textContent = 'Start';
}

function loadFocusStats() {
    const savedTime = localStorage.getItem('pomodoroFocusTime');
    focusTimeSeconds = savedTime ? parseInt(savedTime) : 0;
    updateFocusTimeDisplay();
}

function saveFocusStats() {
    localStorage.setItem('pomodoroFocusTime', focusTimeSeconds);
}

function updateFocusTimeDisplay() {
    totalFocusTimeDisplay.textContent = formatStatsTime(focusTimeSeconds);
}

function logFocusTime(timeInSeconds) {
    focusTimeSeconds += timeInSeconds;
    saveFocusStats();
    updateFocusTimeDisplay(); 
}

// NEW: Focus Room Logic

/**
 * Renders the list of static online users in the focus room modal.
 */
function renderOnlineUsers() {
    onlineUsersList.innerHTML = ''; // Clear existing list
    
    onlineUsers.forEach(user => {
        const listItem = document.createElement('li');
        // Add a dot for the "online" status and the name
        listItem.innerHTML = `
            <span class="user-status-dot"></span>
            <span class="user-name">${user}</span>
        `;
        onlineUsersList.appendChild(listItem);
    });

    onlineCountDisplay.textContent = onlineUsers.length;
}
// --- Event Handlers ---

// Timer Controls
document.getElementById('pomodoro-btn').addEventListener('click', () => switchMode('pomodoro'));
document.getElementById('short-break-btn').addEventListener('click', () => switchMode('shortBreak'));
document.getElementById('long-break-btn').addEventListener('click', () => switchMode('longBreak'));
startStopBtn.addEventListener('click', () => {
    isRunning ? stopTimer() : startTimer();
});
resetBtn.addEventListener('click', resetTimer);


// --- Duration Settings Modal Logic ---
settingsBtn.addEventListener('click', () => {
    pomodoroDurationInput.value = durations.pomodoro / 60;
    shortBreakDurationInput.value = durations.shortBreak / 60;
    longBreakDurationInput.value = durations.longBreak / 60;
    updateFocusTimeDisplay();
    settingsModal.style.display = 'block';

});

resetStatsBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to reset your total focus time? This action cannot be undone.")) {
        focusTimeSeconds = 0;
        saveFocusStats();
        updateFocusTimeDisplay();
        alert("Focus stats have been reset.");
    }
});

closeDurationBtn.addEventListener('click', () => {
    settingsModal.style.display = 'none';
});

saveSettingsBtn.addEventListener('click', () => {
    const newPomodoro = parseInt(pomodoroDurationInput.value) * 60;
    const newShortBreak = parseInt(shortBreakDurationInput.value) * 60;
    const newLongBreak = parseInt(longBreakDurationInput.value) * 60;
    
    if (newPomodoro > 0 && newShortBreak > 0 && newLongBreak > 0) {
        durations.pomodoro = newPomodoro;
        durations.shortBreak = newShortBreak;
        durations.longBreak = newLongBreak;

        if (!isRunning) {
            switchMode(currentMode);
        }
        settingsModal.style.display = 'none';
    } else {
        alert('Please enter valid, positive durations.');
    }
});


// --- Theme Modal Logic ---
themeBtn.addEventListener('click', () => {
    themeModal.style.display = 'block';
});

closeThemeModalBtn.addEventListener('click', () => {
    themeModal.style.display = 'none';
});

// Theme Switching
themeOptions.forEach(option => {
    option.addEventListener('click', () => {
        themeOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        
        const newTheme = option.dataset.theme;
        body.className = body.className.replace(/theme-\w+/g, '');
        body.classList.add(`theme-${newTheme}`);
       
        if(currentMode === 'pomodoro') {
            playThemeAudio(newTheme);       
        }else{
            stopAllAudio(); 
        }
    });
});

// --- Focus Room Modal Logic ---
focusRoomBtn.addEventListener('click', () => {
    renderOnlineUsers(); // Populate the list every time the modal opens
    focusRoomModal.style.display = 'block';
});

closeFocusRoomBtn.addEventListener('click', () => {
    focusRoomModal.style.display = 'none';
});


// --- Quote Fetching (Existing) ---
const quotes = [
    "The best way to get started is to quit talking and begin doing. - Walt Disney",
    "Productivity is never an accident. It is always the result of a commitment to excellence, intelligent planning, and focused effort. - Paul J. Meyer",
    "Don’t count the days, make the days count. - Muhammad Ali",
    "Lost time is never found again. - Benjamin Franklin",
    "You don’t have to see the whole staircase, just take the first step. - Martin Luther King Jr.",
    "Focus on being productive instead of busy. - Tim Ferriss",
    "The key is not to prioritize what’s on your schedule, but to schedule your priorities. - Stephen Covey",
    "Simplicity boils down to two steps: Identify the essential. Eliminate the rest. - Leo Babauta",
    "Start where you are. Use what you have. Do what you can. - Arthur Ashe",
    "Amateurs sit and wait for inspiration, the rest of us just get up and go to work. - Stephen King",
    "It’s not always that we need to do more but rather that we need to focus on less. - Nathan W. Morrison",
    "The future depends on what you do today. - Mahatma Gandhi",
    "Don’t watch the clock; do what it does. Keep going. - Sam Levenson ",
    "The secret of getting ahead is getting started. - Mark Twain",
    "The only way to do great work is to love what you do. - Steve Jobs",
    "The best way to predict the future is to create it. - Abraham Lincoln",
    "Your mind is for having ideas, not holding them. - David Allen",
    "Concentrate all your thoughts upon the work at hand. The sun's rays do not burn until brought to a focus. - Alexander Graham Bell",
    "Don’t let yesterday take up too much of today. - Will Rogers"
];

function getRandomQuote() {
    const index = Math.floor(Math.random() * quotes.length);
    quoteDisplay.textContent = quotes[index];
}


// --- To-Do Sidebar Logic ---

// Logic to toggle the To-Do Sidebar visibility
todoBtn.addEventListener('click', () => {
    todoSidebar.classList.toggle('visible');
});

hideTodoBtn.addEventListener('click', () => {
    todoSidebar.classList.remove('visible');
});

function addTask() {
    const taskText = newTaskInput.value.trim();
    if (taskText === '') return;

    const listItem = document.createElement('li');
    listItem.innerHTML = `
        <span class="task-text">${taskText}</span>
        <button class="delete-btn">Delete</button>
    `;
    
    listItem.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation(); 
        e.target.closest('li').remove();
    });

    listItem.addEventListener('click', () => {
        listItem.classList.toggle('completed');
    });

    taskList.appendChild(listItem);
    newTaskInput.value = ''; 
}

addTaskBtn.addEventListener('click', addTask);
newTaskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Universal window click listener for modals
window.addEventListener('click', (event) => {
    if (event.target === settingsModal) {
        settingsModal.style.display = 'none';
    }
    if (event.target === themeModal) {
        themeModal.style.display = 'none';
    }
});


// --- Initialization ---
function init() {
    switchMode('pomodoro'); // Initialize to Pomodoro mode
    getRandomQuote(); // Display a quote on load
    loadFocusStats(); // Load focus stats from localStorage
}

init();

