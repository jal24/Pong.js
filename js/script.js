    //Components
    var lPaddle;
    var rPaddle;
    var ball;
    var score1;
    var score2;
    var startBtn;

    //Ball Velocity
    var ballVelX;
    var ballVelY;

    //Player scores
    var player1score = 0;
    var player2score = 0;

    //Variables
    var ballVelXTemp;
    var ballVelYTemp;
    var paused = false;
    var gOver = false;    
    var cpuOpponentEnabled = false;
    var soundEnabled = true;

    //Sounds
    const paddleSound = new Howl({ src: ["audio/beep.wav"] });
    const wallSound = new Howl({ src: ["audio/boop.wav"] });
    const scoreSound = new Howl({ src: ["audio/score.wav"] });
    const pauseSound = new Howl({ src: ["audio/pause.wav"]});
    const gOverSound = new Howl({ src: ["audio/gameover.wav"]});

    //Howler global volume
    Howler.volume([0.2]);

    //Sound API wrapper function
    function playSound(sound){
        if(soundEnabled){
            sound.play();
        }
    }

    //Initialize game components and state
    function init_Game(){
        lPaddle = new game_Component(15, 50, "white", 10, 225);
        rPaddle = new game_Component(15, 50, "white", 775, 225);
        ball = new game_Component(10, 10, "white", 385, 250);
        score1 = new game_Component("30px", "Press Start 2P", "white", 270, 45, "text");
        score2 = new game_Component("30px", "Press Start 2P", "white", 500, 45, "text");
        startBtn = new menu_Button(205, 50, "Start Game", "white", "#D8D8D8", 295, 260);
        document.fonts.load('30px "Press Start 2P"').then(() => game_Window.initialize());
        ballVelY = randomVel(-4, 4);
        ballVelX = randomVel(-4, 4);
    }

    function drawStartGameScreen(){
        var ctx = game_Window.context;
            drawCenterLine();
            score1.text = player1score;
            score1.update();
            score2.text = player2score;
            score2.update();
            lPaddle.update();
            rPaddle.update();
            

            //Draw "Start Game" window
            game_Window.drawMenu();
            ctx.font = "30px 'Press Start 2P'";
            ctx.fillStyle = "white";
            ctx.fillText("PONG.js", 295, 235);
            startBtn.drawButton();

            //Check for Start Game click
            game_Window.canvas.addEventListener('click', handleStartClick);

            //Check for Start button hover
            game_Window.canvas.addEventListener('mousemove', handleStartHover);
    }

    function handleStartClick(e) {
        const mousePos = getMousePos(game_Window.canvas, e);

        if (!isInside(mousePos, startBtn)) return;

        game_Window.canvas.removeEventListener("click", handleStartClick);
        game_Window.canvas.removeEventListener("mousemove", handleStartHover);
        game_Window.canvas.style.cursor = "default";

        playSound(paddleSound);
        game_Window.start();
    }

    function handleStartHover(e) {
        const mousePos = getMousePos(game_Window.canvas, e);
        const hovered = isInside(mousePos, startBtn);

        if (hovered !== startBtn.isHovered) {
            startBtn.isHovered = hovered;
            game_Window.canvas.style.cursor = hovered ? "pointer" : "default";
            startBtn.drawButton();
        }
    }

    //Draw center line
    function drawCenterLine(){
        var ctx = game_Window.context;
            ctx.lineWidth = 8;
            ctx.strokeStyle = "white";
            ctx.beginPath();
            ctx.setLineDash([15, 10]);
            ctx.moveTo(394, 0);
            ctx.lineTo(394, 500);
            ctx.stroke();
    }

    //Game window object
    var game_Window = {
        canvas: document.getElementById("game_window"),
        initialize: function() {
            this.context = this.canvas.getContext("2d");
            drawStartGameScreen();
        },
        start: function() {            
            this.interval = setInterval(updateWindow, 15);
        },
        clear: function() {
            this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        },
        drawMenu: function(){
            const ctx = this.context;
            ctx.fillStyle = "black";
            ctx.fillRect(250, 150, 300, 200);
            ctx.lineWidth = 3;
            ctx.strokeStyle = "white";
            ctx.setLineDash([]);
            ctx.strokeRect(250, 150, 300, 200);
        },
        pause: function() {
            playSound(pauseSound);
            const ctx = this.context;
            ballVelXTemp = ballVelX;
            ballVelYTemp = ballVelY;
            ballVelX = 0; 
            ballVelY = 0;
            this.drawMenu();
            ctx.font = "20px 'Press Start 2P'";
            ctx.textAlign = "left";
            ctx.fillStyle = "white";
            ctx.fillText("** Paused **", 280, 255);
        },
        unpause: function() {
            ballVelX = ballVelXTemp;
            ballVelY = ballVelYTemp;
        },
        gameOver: function() {
            gOver = true;            
        },
        drawGameOver: function() {
            const ctx = this.context;
            this.drawMenu();
            ctx.font = "20px 'Press Start 2P'";
            ctx.textAlign = "left";
            ctx.fillStyle = "white";
            let gOverText = "";
            if(player1score == 11){
                gOverText = "Player 1 Wins";
            }else if(player2score == 11){
                gOverText = "Player 2 Wins";
            }
            ctx.fillText(gOverText, 270, 255);
        },
        restart: function() {
            gOver = false;
            player1score = 0;
            player2score = 0;
            lPaddle.x = 10;
            lPaddle.y = 225;
            rPaddle.x = 775;
            rPaddle.y = 225;
            ball.x = 385;
            ball.y = 250;
            ballVelY = randomVel(-4, 4);
            ballVelX = randomVel(-4, 4);
        }
    }

    //Clickable menu button constructor
    function menu_Button(width, height, text, color, hoverColor, x, y, isHovered){
        this.width = width;
        this.height = height;
        this.text = text;
        this.color = color;
        this.hoverColor = hoverColor;
        this.x = x;
        this.y = y;
        this.isHovered = isHovered;

        this.drawButton = function(){
            ctx = game_Window.context;
            // Draw background
            ctx.fillStyle = this.isHovered ? this.hoverColor : this.color;
            ctx.fillRect(this.x, this.y, this.width, this.height);

            // Draw text
            ctx.fillStyle = 'black';
            ctx.font = "15px 'Press Start 2P'";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
            this.text, 
            this.x + this.width / 2, 
            this.y + this.height / 2
            );
        }
    }

    //Game component constructor
    function game_Component(width, height, color, x, y, type){
        this.type = type;
        this.width = width;
        this.height = height;
        this.velY = 0;
        this.x = x;
        this.y = y;
        //Render game component to canvas
        this.update = function() {
            ctx = game_Window.context;
            if(this.type == "text"){
                ctx.font = this.width + ' "' + this.height + '"';
                ctx.fillStyle = color;
                ctx.textAlign = "left";
                ctx.textBaseline = "bottom";
                ctx.fillText(this.text, this.x, this.y);
            }else{  
                ctx.fillStyle = color;
                ctx.fillRect(this.x, this.y, this.width, this.height);
            }
            
        }
        //Update position of game component
        this.updatePos = function() {
            this.y += this.velY;
            this.boundaryCollision();
        }
        //Check for upper and lower boundary collision
        this.boundaryCollision = function() {
            var bottom = game_Window.canvas.height - this.height;
            var top = 0;
            if(this.y > bottom){
                this.y = bottom;
                if(this === ball){
                    ballVelY = -ballVelY;
                    playSound(wallSound);
                }
            }else if(this.y < top){
                this.y = top;
                if(this === ball){
                    ballVelY = -ballVelY;
                    playSound(wallSound);
                }
            }
        }
        //Check for collision between ball and paddles
        this.collideWith = function(obj, pdlDir){
            var ballLeft = this.x;
            var ballRight = this.x + (this.width);
            var ballTop = this.y;
            var ballBtm = this.y + (this.height);
            var pdlLeft = obj.x;
            var pdlRight = obj.x + (obj.width);
            var pdlTop = obj.y;
            var pdlBtm = obj.y + (obj.height);
            var collision = true;
            if(pdlDir == "right"){
                if((ballTop > pdlBtm) || (ballBtm < pdlTop) || (ballRight < pdlLeft) || (ballLeft > pdlLeft)){
                    collision = false;
                }
            }else if(pdlDir == "left"){
                if((ballTop > pdlBtm) || (ballBtm < pdlTop) || (ballLeft > pdlRight) || (ballRight < pdlRight)){
                    collision = false;
                }
            }
            return collision;
        }
    }

    //Main game loop function
    var updateWindow = () => {
        if(gOver){
            game_Window.drawGameOver();
        }else if(!paused){

            if(ball.collideWith(rPaddle, "right")){
                playSound(paddleSound);
                ballVelX = -ballVelX;
            }else if(ball.collideWith(lPaddle, "left")){
                playSound(paddleSound);
                ballVelX = -ballVelX;
            }
            //Check for player score
            if(ball.x < 0){
                playSound(scoreSound);
                player2score++;
                ball.x = 385;
                ball.y = 250;
                ballVelY = randomVel(-4, 4);
                ballVelX = randomVel(-4, 4);
            }else if(ball.x > 800){
                playSound(scoreSound);
                player1score++;
                ball.x = 385;
                ball.y = 250;
                ballVelY = randomVel(-4, 4);
                ballVelX = randomVel(-4, 4);
            }
            //Check for game over
            if(player1score == 11 || player2score == 11){
                playSound(gOverSound);
                game_Window.gameOver();                
            }
            game_Window.clear();
            drawCenterLine();
            score1.text = player1score;
            score1.update();
            score2.text = player2score;
            score2.update();
            lPaddle.updatePos();
            lPaddle.update();

            if(cpuOpponentEnabled){
                updateCpuPaddle();
            }
            
            rPaddle.updatePos();
            rPaddle.update();
            ball.x += ballVelX;
            ball.y += ballVelY;
            ball.updatePos();
            ball.update();
        }
    }

    //Handle CPU paddle movement
    function updateCpuPaddle() {
        const ballCenter = ball.y + ball.height / 2;
        const paddleCenter = rPaddle.y + rPaddle.height / 2;
        const difference = ballCenter - paddleCenter;
        const deadZone = 8;
        const cpuSpeed = 2;

        if (Math.abs(difference) < deadZone) {
            rPaddle.velY = 0;
        } else {
            rPaddle.velY = Math.sign(difference) * cpuSpeed;
        }
    }

    //Check if a point is inside a given rect on canvas
    function isInside(pos, rect) {
        return pos.x > rect.x && pos.x < rect.x + rect.width &&
            pos.y < rect.y + rect.height && pos.y > rect.y;
    }

    //Check if mouse inside defined rect on canvas
    function getMousePos(canvas, event) {
        const rect = canvas.getBoundingClientRect();
        return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
        };
    }

    //Listen for a keypress or release
    window.addEventListener("keydown", checkKeyPressed);
    window.addEventListener("keyup", checkKeyReleased);

    //Check which key is pressed and make changes accordingly
    function checkKeyPressed(e){        
        const key = e.key;
        const ElAudioIcon = document.getElementById("audio-icon");

        if (gOver) {
            if (key.toLowerCase() === "r") {
                game_Window.restart();
            }
            return;
        }

        switch (key) {
            case "p":
            case "P":
                if(e.repeat) return;
                if (paused) {
                    paused = false;
                    game_Window.unpause();
                } else {
                    paused = true;
                    game_Window.pause();
                }
                break;

            case "w":
            case "W":
                if (!paused) lPaddle.velY = -4;
                break;

            case "s":
            case "S":
                if (!paused) lPaddle.velY = 4;
                break;

            case "ArrowUp":
                e.preventDefault();
                if (!paused && !cpuOpponentEnabled) rPaddle.velY = -4;
                break;

            case "ArrowDown":
                e.preventDefault();
                if (!paused && !cpuOpponentEnabled) rPaddle.velY = 4;
                break;

            case "c":
            case "C":
                if(e.repeat) return;
                cpuOpponentEnabled = !cpuOpponentEnabled;
                rPaddle.velY = 0;
                break;

            case "m":
            case "M":
                if(e.repeat) return;
                setSoundEnabled(!soundEnabled);
                break;
        }
    }

    //Sound icon handler
    const audioIcon = document.getElementById("audio-icon");

    function setSoundEnabled(enabled) {
        soundEnabled = enabled;
        Howler.mute(!enabled);

        audioIcon.classList.toggle("bx-volume-full", enabled);
        audioIcon.classList.toggle("bx-volume-mute", !enabled);
    }

    //Check if key is released and set paddle velocity value to 0
    function checkKeyReleased(e){
        if(e.key.toLowerCase() === 'w' || e.key.toLowerCase() === 's'){
            lPaddle.velY = 0;
        }else if(e.key == 'ArrowUp' || e.key == 'ArrowDown'){
            rPaddle.velY = 0;
        }
    }

    //Get random starting velocity for ball
    function randomVel(minVel, maxVel){
        var randVel = Math.random() < 0.5 ? maxVel : minVel;
        
        return randVel;
    }

    init_Game();