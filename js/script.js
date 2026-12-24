    //Components
    var lPaddle;
    var rPaddle;
    var ball;
    var score1;
    var score2;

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

    //Start game loop
    function start_Game(){
        lPaddle = new game_Component(15, 50, "white", 10, 225);
        rPaddle = new game_Component(15, 50, "white", 775, 225);
        ball = new game_Component(10, 10, "white", 385, 250);
        score1 = new game_Component("30px", "Press Start 2P", "white", 270, 45, "text");
        score2 = new game_Component("30px", "Press Start 2P", "white", 500, 45, "text");
        game_Window.start();
        ballVelY = randomVel(-4, 4);
        ballVelX = randomVel(-4, 4);
    }

    //Game window object
    var game_Window = {
        canvas: document.getElementById("game_window"),
        start: function() {
            this.context = this.canvas.getContext("2d");
            this.interval = setInterval(updateWindow, 15);
        },
        clear: function() {
            this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        },
        pause: function() {
            ballVelXTemp = ballVelX;
            ballVelYTemp = ballVelY;
            ballVelX = 0; 
            ballVelY = 0;
        },
        unpause: function() {
            ballVelX = ballVelXTemp;
            ballVelY = ballVelYTemp;
        },
        gameOver: function() {
            gOver = true;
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
                if(ball.y == game_Window.canvas.height - ball.height){
                    ballVelY = -ballVelY;
                }
            }else if(this.y < top){
                this.y = top;
                if(ball.y == top){
                    ballVelY = -ballVelY;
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
        if(gOver == true){
            let ctx = game_Window.context;
            ctx.fillStyle = "black";
            ctx.fillRect(250, 150, 300, 200);
            ctx.lineWidth = 3;
            ctx.strokeStyle = "white";
            ctx.setLineDash([]);
            ctx.strokeRect(250, 150, 300, 200);
            ctx.font = "20px 'Press Start 2P'";
            ctx.fillStyle = "white";
            let gOverText = "";
            if(player1score == 11){
                gOverText = "Player 1 Wins";
            }else if(player2score == 11){
                gOverText = "Player 2 Wins";
            }
            ctx.fillText(gOverText, 270, 255);
        }else{
            if(ball.collideWith(rPaddle, "right")){
                ballVelX = -ballVelX;
            }else if(ball.collideWith(lPaddle, "left")){
                ballVelX = -ballVelX;
            }
            //Check for player score
            if(ball.x < 0){
                player2score++;
                ball.x = 385;
                ball.y = 250;
                ballVelY = randomVel(-4, 4);
                ballVelX = randomVel(-4, 4);
            }else if(ball.x > 800){
                player1score++;
                ball.x = 385;
                ball.y = 250;
                ballVelY = randomVel(-4, 4);
                ballVelX = randomVel(-4, 4);
            }
            //Check for game over
            if(player1score == 11 || player2score == 11){
                game_Window.gameOver();
            }
            game_Window.clear();
            var ctx = game_Window.context;
            ctx.lineWidth = 8;
            ctx.strokeStyle = "white";
            ctx.beginPath();
            ctx.setLineDash([15, 10]);
            ctx.moveTo(394, 0);
            ctx.lineTo(394, 500);
            ctx.stroke();
            score1.text = player1score;
            score1.update();
            score2.text = player2score;
            score2.update();
            lPaddle.updatePos();
            lPaddle.update();
            rPaddle.updatePos();
            rPaddle.update();
            ball.x += ballVelX;
            ball.y += ballVelY;
            ball.updatePos();
            ball.update();
        }
    }

    //Listen for a keypress or release
    window.addEventListener("keydown", checkKeyPressed);
    window.addEventListener("keyup", checkKeyReleased);

    //Check which key is pressed and make changes accordingly
    function checkKeyPressed(e){
        if(paused == false){
            if(e.keyCode == 87){
                lPaddle.velY = -4;
            }else if(e.keyCode == 83){
                lPaddle.velY = 4;
            }else if(e.keyCode == 38){
                e.preventDefault();
                rPaddle.velY = -4;
            }else if(e.keyCode == 40){
                e.preventDefault();
                rPaddle.velY = 4;
            }else if(e.keyCode == 80){
                paused = true;
                game_Window.pause();
            }
        }else{
            if(e.keyCode == 80){
                paused = false;
                game_Window.unpause();
            }
        }

        if(gOver == true){
            if(e.keyCode == 82){
                game_Window.restart();
            }
        }
    }

    //Check if key is released and set velocity value to 0
    function checkKeyReleased(e){
        if(e.keyCode == 87 || e.keyCode == 83){
            lPaddle.velY = 0;
        }else if(e.keyCode == 38 || e.keyCode == 40){
            rPaddle.velY = 0;
        }
    }

    //Get random starting velocity for ball
    function randomVel(minVel, maxVel){
        var randVel = Math.random() < 0.5 ? maxVel : minVel;
        
        return randVel;
    }

    start_Game();