document.addEventListener('DOMContentLoaded', () => {
    const choiceCards = document.querySelectorAll('.choice-card');
    const consequenceTitle = document.getElementById('consequence-title');
    const consequenceText = document.getElementById('consequence-text');
    const consequenceExplanation = document.getElementById('consequence-explanation');
    const consequenceExplanationBox = document.getElementById('consequence-explanation-box');
    const consequenceBg = document.getElementById('consequence-bg');
    const btnConsequenceAction = document.getElementById('btn-consequence-action');
    const miniPlanContainer = document.getElementById('mini-plan-container');

    // Consequence configurations
    const outcomes = {
        'A': {
            success: false,
            bgClass: 'bg-pulse-red',
            title: "MAUVAIS CHOIX ❌",
            titleColor: "var(--color-red)",
            text: "L'escalier principal est situé dans l'aile effondrée. Les débris bloquent l'accès. La structure est instable. Vous rebroussez chemin, perdant un temps précieux.",
            explanation: "Lors d'un effondrement partiel, évitez toujours les zones proches de l'impact. Les structures adjacentes peuvent céder à tout moment.",
            btnText: "Réessayer"
        },
        'B': {
            success: true,
            bgClass: 'bg-fade-green',
            title: "BON CHOIX ✅",
            titleColor: "var(--color-green)",
            text: "Bonne décision. Le couloir nord est intact. La sortie de secours est accessible. Vous évacuez le bâtiment en sécurité en 2 minutes 14 secondes.",
            explanation: null, // No detailed explanation needed for correct choice, show animation
            btnText: "Voir le plan rénové du campus"
        },
        'C': {
            success: false,
            bgClass: 'bg-pulse-orange',
            title: "MAUVAIS CHOIX ❌",
            titleColor: "var(--color-red)",
            text: "Attendre peut sembler sûr, mais la fumée se propage rapidement. Sans visibilité sur l'état du bâtiment, rester immobile est dangereux.",
            explanation: "Les consignes d'évacuation sont formelles : évacuez toujours dès le déclenchement de l'alarme, sauf ordre contraire des secours.",
            btnText: "Réessayer"
        }
    };

    choiceCards.forEach(card => {
        card.addEventListener('click', () => {
            const choice = card.getAttribute('data-choice');
            window.appState.choiceMade = choice;

            // Build Page 3 Dynamically
            const outcome = outcomes[choice];

            consequenceTitle.innerText = outcome.title;
            consequenceTitle.style.color = outcome.titleColor;
            consequenceText.innerText = outcome.text;

            if (outcome.explanation) {
                consequenceExplanation.innerText = outcome.explanation;
                consequenceExplanationBox.classList.remove('hidden');
            } else {
                consequenceExplanationBox.classList.add('hidden');
            }

            // Reset and apply new background animation
            consequenceBg.className = 'consequence-bg ' + outcome.bgClass;

            btnConsequenceAction.innerText = outcome.btnText;

            // Handle mini plan for choice B
            if (choice === 'B') {
                miniPlanContainer.classList.remove('hidden');
                drawMiniPlan();
            } else {
                miniPlanContainer.classList.add('hidden');
                // Stop any previous mini plan animation loop by clearing content
                miniPlanContainer.innerHTML = '';
            }

            // Transition to page 3
            if (window.goToPage) {
                window.goToPage(3);

                // Keep the button hidden for a few seconds so user reads the text
                btnConsequenceAction.classList.add('hidden');
                setTimeout(() => {
                    btnConsequenceAction.classList.remove('hidden');
                }, 3000);
            }
        });
    });

    btnConsequenceAction.addEventListener('click', () => {
        const choice = window.appState.choiceMade;
        if (choice === 'B') {
            // Go to page 4
            window.goToPage(4);
        } else {
            // Go back to choice page
            window.goToPage(2);
        }
    });

    // Mini visualizer on choice B consequence
    function drawMiniPlan() {
        miniPlanContainer.innerHTML = '<canvas id="canvas-mini-plan" width="600" height="200"></canvas>';
        const canvas = document.getElementById('canvas-mini-plan');
        const ctx = canvas.getContext('2d');

        let offset = 0;
        let animationId;

        function animatePath() {
            ctx.clearRect(0, 0, 600, 200);

            // Background fill
            ctx.fillStyle = '#151515';
            ctx.fillRect(0, 0, 600, 200);

            // Base Building Structure
            ctx.strokeStyle = '#333';
            ctx.setLineDash([]);
            ctx.lineWidth = 4;
            ctx.strokeRect(50, 50, 480, 100);

            // Danger zone (Left wing)
            ctx.fillStyle = 'rgba(255,0,0,0.3)';
            ctx.fillRect(50, 50, 150, 100);
            ctx.fillStyle = '#FF2020';
            ctx.font = '700 14px Oswald';
            ctx.fillText('Zone Effondrée', 70, 105);

            // Text "Votre position"
            ctx.fillStyle = '#888888';
            ctx.fillText('Départ', 220, 105);

            // Safe Path (Animated dashed green line)
            ctx.beginPath();
            ctx.moveTo(270, 100);
            ctx.lineTo(480, 100);
            ctx.lineTo(480, 180);

            ctx.strokeStyle = '#00FF88';
            ctx.setLineDash([10, 10]);
            ctx.lineDashOffset = -offset;
            ctx.lineWidth = 5;
            ctx.stroke();

            // End / Output
            ctx.fillStyle = '#00FF88';
            ctx.font = '700 16px Oswald';
            ctx.fillText('SORTIE', 460, 195);

            offset++;

            if (window.appState.choiceMade === 'B' && !document.getElementById('page-3').classList.contains('hidden')) {
                animationId = requestAnimationFrame(animatePath);
            } else {
                cancelAnimationFrame(animationId);
            }
        }

        animatePath();
    }
});
