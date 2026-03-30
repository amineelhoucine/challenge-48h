// Global State
window.appState = {
    choiceMade: null, // 'A', 'B', or 'C'
    alarmPlaying: false
};

// Elements cache
const pages = {
    1: document.getElementById('page-1'),
    2: document.getElementById('page-2'),
    3: document.getElementById('page-3'),
    4: document.getElementById('page-4')
};

const alarmSound = document.getElementById('alarm-sound');
const btnStart = document.getElementById('btn-start');
const startOverlay = document.getElementById('start-overlay');
const btnToPage2 = document.getElementById('btn-to-page2');

// Global navigation function
window.goToPage = function(pageNum) {
    // Fade out everyone
    Object.values(pages).forEach(page => {
        if(page.classList.contains('active')) {
            page.classList.remove('active');
            setTimeout(() => page.classList.add('hidden'), 1500);
        }
    });
    
    // Fade in target after crossfade delay
    setTimeout(() => {
        pages[pageNum].classList.remove('hidden');
        // Very small delay to allow display computation before forcing opacity
        setTimeout(() => pages[pageNum].classList.add('active'), 50);
        
        // Trigger specific events based on page
        if (pageNum === 4 && typeof window.drawPlan === 'function') {
            window.drawPlan();
        }
    }, 1500);
};

document.addEventListener('DOMContentLoaded', () => {
    
    // Bypass autoplay audio policy via start button
    btnStart.addEventListener('click', () => {
        startOverlay.classList.add('hidden');
        
        // Play audio
        alarmSound.volume = 0.4;
        alarmSound.play().catch(e => console.log('Audio playback blocked', e));
        
        // Start 3D Animation defined in scene3d.js
        if (typeof window.startCollapseAnimation === 'function') {
            window.startCollapseAnimation();
        }
        
        // Start typing effect for dramatic text after 3 seconds of simulation
        setTimeout(typeWriterText, 3000);
    });

    function typeWriterText() {
        const dramaticText = document.getElementById('dramatic-text');
        dramaticText.parentElement.classList.remove('hidden'); // Show container if hidden initially
        
        const textToType = "Il est 14h23. Vous êtes au 2ème étage du campus Ynov Strasbourg.\nSoudain, le sol tremble. Une partie du bâtiment vient de s'effondrer.\nL'alarme retentit. Vous avez peu de temps.";
        
        let i = 0;
        dramaticText.innerHTML = '';
        const defaultSpeed = 35; // MS per char
        
        function typeChar() {
            if (i < textToType.length) {
                if (textToType.charAt(i) === '\n') {
                    dramaticText.innerHTML += '<br><br>';
                } else {
                    dramaticText.innerHTML += textToType.charAt(i);
                }
                i++;
                setTimeout(typeChar, defaultSpeed);
            } else {
                // Once text finishes, display next button
                setTimeout(() => {
                    btnToPage2.classList.remove('hidden');
                }, 800);
            }
        }
        
        typeChar();
    }

    btnToPage2.addEventListener('click', () => {
        window.goToPage(2);
    });
    
    document.getElementById('btn-restart').addEventListener('click', () => {
        window.location.reload(); // Hard reset for simplicity
    });
});
