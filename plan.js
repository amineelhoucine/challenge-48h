window.drawPlan = function () {
    const canvas = document.getElementById('campus-plan');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Abstract Safe Campus Walls
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#555555';
    ctx.fillStyle = '#1e1e1e';

    // Create central U-shaped building path
    const buildPath = new Path2D();
    buildPath.moveTo(150, 80);
    buildPath.lineTo(800, 80);
    buildPath.lineTo(800, 420);
    buildPath.lineTo(600, 420);
    buildPath.lineTo(600, 250);
    buildPath.lineTo(350, 250);
    buildPath.lineTo(350, 420);
    buildPath.lineTo(150, 420);
    buildPath.closePath();

    ctx.fill(buildPath);
    ctx.stroke(buildPath);

    // 2. Add structural cross-walls for internal corridors
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#333333';
    ctx.beginPath();
    ctx.moveTo(350, 80); ctx.lineTo(350, 250);
    ctx.moveTo(600, 80); ctx.lineTo(600, 250);
    ctx.stroke();

    // 3. Draw Collapsed Zone (Bottom Left Wing)
    ctx.fillStyle = 'rgba(255, 32, 32, 0.15)';
    ctx.fillRect(150, 250, 200, 170);

    // Red Hatches
    ctx.save();
    ctx.beginPath();
    ctx.rect(150, 250, 200, 170);
    ctx.clip();

    ctx.strokeStyle = 'rgba(255, 32, 32, 0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 600; i += 12) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(i, 0);
        ctx.stroke();
    }
    ctx.restore();

    // Collapsed Zone Label
    ctx.fillStyle = '#FF2020';
    ctx.font = '700 20px Oswald';
    ctx.fillText('ZONE EFFONDRÉE', 170, 345);

    // 4. Barricades (No Entry visual markers)
    ctx.strokeStyle = '#FF2020';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(150, 240);
    ctx.lineTo(350, 240); // Block from Top
    ctx.moveTo(360, 250);
    ctx.lineTo(360, 420); // Block from Right Side
    ctx.stroke();

    function drawCross(x, y) {
        ctx.beginPath();
        ctx.moveTo(x - 10, y - 10); ctx.lineTo(x + 10, y + 10);
        ctx.moveTo(x + 10, y - 10); ctx.lineTo(x - 10, y + 10);
        ctx.stroke();
    }
    drawCross(250, 240); // Top cross
    drawCross(360, 335); // Right cross

    // 5. New Escapes (Green Blocks)
    ctx.fillStyle = '#00FF88';

    // Main North Exit
    ctx.fillRect(430, 65, 120, 15);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 16px Impact';
    ctx.fillText('SORTIE NORD', 445, 78);

    // Emergency East Exit
    ctx.fillStyle = '#00FF88';
    ctx.fillRect(785, 200, 15, 100);
    ctx.fillStyle = '#000000';
    ctx.save();
    ctx.translate(798, 280);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('SECOURS', 0, 0);
    ctx.restore();

    // 6. Safe Escape Routes (Animated Green Dashed Lines)
    // Draw directly, no animation needed on this static map
    ctx.strokeStyle = '#00FF88';
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 10]);

    // Route 1 (from central to North Output)
    ctx.beginPath();
    ctx.moveTo(250, 180);
    ctx.lineTo(490, 180);
    ctx.lineTo(490, 95);
    ctx.stroke();
    drawArrow(ctx, 490, 115, 490, 95);
    drawArrow(ctx, 350, 180, 400, 180);

    // Route 2 (from East Wing to Secours)
    ctx.beginPath();
    ctx.moveTo(700, 380);
    ctx.lineTo(700, 250);
    ctx.lineTo(770, 250);
    ctx.stroke();
    drawArrow(ctx, 740, 250, 770, 250);
    drawArrow(ctx, 700, 320, 700, 280);

    ctx.setLineDash([]); // Reset line dash for subsequent draws

    // 7. Assembly Point (Point de Rassemblement)
    const prPoint = { x: 490, y: 30 };
    ctx.fillStyle = '#00FF88';
    ctx.beginPath();
    ctx.arc(prPoint.x, prPoint.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px Impact';
    ctx.textAlign = 'center';
    ctx.fillText('PR', prPoint.x, prPoint.y + 5);
    ctx.textAlign = 'left'; // Reset

    // 8. Smoke Sensors Strategy
    const sensorPoints = [
        { x: 230, y: 120 },
        { x: 430, y: 120 },
        { x: 700, y: 120 },
        { x: 700, y: 220 },
        { x: 700, y: 320 }
    ];

    sensorPoints.forEach(p => {
        // Draw satellite icon equivalent manually
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12, -Math.PI / 3, Math.PI / 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x, p.y, 18, -Math.PI / 3, Math.PI / 3);
        ctx.stroke();
    });

    // Helper: Draw Arrow Heads on lines
    function drawArrow(context, fromx, fromy, tox, toy) {
        const headlen = 15;
        const angle = Math.atan2(toy - fromy, tox - fromx);
        context.setLineDash([]);
        context.beginPath();
        context.moveTo(tox, toy);
        context.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
        context.moveTo(tox, toy);
        context.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
        context.stroke();
    }
};
