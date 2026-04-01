class Player {
    constructor(name,score) {
        this.name = name;
        this.score = score;
        this.color = playerColors[players.length];
    }
}

class AnsweredQuestion {
    constructor(question, correctAnswer, selectedAnswer) {
        this.question = question;
        this.correctAnswer = correctAnswer;
        this.selectedAnswer = selectedAnswer;
        this.player = players[currentPlayerIndex].name;
        this.playerColor = players[currentPlayerIndex].color;
    }
}

let players = [];
const playerColors = ['#fffb00', '#df7b00', '#4e6df7', '#ed6af7'];
let questionData = [];
let question;
let currentPlayerIndex = 0;
let answeredQuestions = [];

// SetPage to player-selection as soon as file loads
setPage('player-selection');

// I put runQuiz closer to the top to make it more readable, displayResults and createReview on the bottom because they are long and repetitive
async function runQuiz() {
    initializePlayers();
    
    const numberOfQuestions = parseInt(document.getElementById('difficulty').value * players.length);
    
    await loadQuestionData(document.getElementById('subjects').value);
    
    while (answeredQuestions.length < numberOfQuestions) {
        displayQuestion();

        await new Promise(function(resolve) {
            let timeLeft = 30;
            const timerDisplay = document.getElementById('timer');
    
            timerDisplay.textContent = `Time Left: ${timeLeft}s`;

            const countdown = setInterval(function() {
                timeLeft--;
                timerDisplay.textContent = `Time Left: ${timeLeft}s`;
        
                if (timeLeft <= 0) {
                    handleChoice();
                }
            }, 1000);

            document.getElementById('submit-btn').addEventListener('click', handleChoice);

            function handleChoice() {
            clearInterval(countdown);
            document.getElementById('submit-btn').removeEventListener('click', handleChoice);
            checkAnswer();
            resolve();
            }
        });

        addAnsweredQuestion();
        currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
    }
    displayResults();
    createReview();
}

// Event listeners for navigation between first pages
document.getElementById('next-btn').addEventListener('click', function(event) {
    setPage("quiz-settings");
});

document.getElementById('back-btn').addEventListener('click', function(event) {
    setPage("player-selection");
});

// Event listener that starts quiz
document.getElementById('start-btn').addEventListener('click', async function(event) {
    runQuiz();
});

// Event listeners for grids to set active buttons
document.getElementById('player-btns').addEventListener('click', function(event) {
    if (event.target.classList.contains('btn')) {
        setButtonAsActive(event.target);
    }
});

document.getElementById('answer-btns').addEventListener('click', function(event) {
    if (event.target.classList.contains('btn')) {
        setButtonAsActive(event.target);

        document.getElementById('answer-btns').querySelectorAll('.btn').forEach(btn => btn.style.backgroundColor = '');
        event.target.style.backgroundColor = playerColors[currentPlayerIndex];
    }
});

document.getElementById('back-to-results-btn').addEventListener('click', function() {
        setPage('results');
});

document.getElementById('new-game-btn').addEventListener('click', function() {
    resetQuiz();
});

document.getElementById('review-btn').addEventListener('click', function() {
    setPage('review');
});    


// Functions for setting pages and setting buttons as active
function setPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

function setButtonAsActive(button) {
    document.querySelectorAll('.btn').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    document.getElementById('submit-btn').disabled = false;
}


// Quiz functions, initializePlayers creates from 1 to 4 players and puts them in array
function initializePlayers() {
    numOfPlayers = parseInt(document.getElementById('player-btns').querySelector('.btn.active').textContent);

    for (let i = 1; i <= numOfPlayers; i++) {
        players.push(new Player(`Player ${i}`, 0));
    }

    console.log(players);
}

// Fetches questions from JSON file (In which i also made all answers unique)
async function loadQuestionData(subject) {
    const response = await fetch('data.json');
    const allData = await response.json();

    if (subject === 'Mixed') {
        questionData = [allData.HTML, allData.CSS, allData.JavaScript].flat();
    }
    else {
        questionData = allData[subject];
    }

    console.log(questionData);
}


function getRandomQuestion() {
    const randomIndex = Math.floor(Math.random() * questionData.length);
    questionToGet = questionData[randomIndex];
    questionData.splice(randomIndex, 1);
    return questionToGet;
}


function displayQuestion() {
    setPage('quiz');
    question = getRandomQuestion();
    document.getElementById('submit-btn').disabled = true;
    document.getElementById('answer-btns').querySelectorAll('.btn').forEach(btn => btn.style.backgroundColor = '');

    document.getElementById('player-name').textContent = players[currentPlayerIndex].name;
    document.getElementById('player-name').style.color = playerColors[currentPlayerIndex];
    document.getElementById('question').textContent = question.Question;

    const answerButtons = document.getElementById('answer-btns').querySelectorAll('.btn');
    answerButtons.forEach((button, index) => {
        button.textContent = question.Answers[index];
    });

    document.getElementById('answer-btns').querySelectorAll('.btn').forEach(btn => btn.classList.remove('active'));
}


function checkAnswer() {
    chosenAnswer = document.getElementById('answer-btns').querySelector('.btn.active');
    
    if (chosenAnswer === null) {
        return;
    }
    if (chosenAnswer.textContent.trim() === question.CorrectAnswer) {
        players[currentPlayerIndex].score += 10;
    }
}

// After a question is answered, adds it to an array to display in review
function addAnsweredQuestion() {
    const chosenAnswer = document.getElementById('answer-btns').querySelector('.btn.active');
    const selectedAnswer = chosenAnswer ? chosenAnswer.textContent.trim() : null;
    answeredQuestions.push(new AnsweredQuestion(question.Question, question.CorrectAnswer, selectedAnswer));
}


function resetQuiz() {
    players = [];
    questionData = [];
    currentPlayerIndex = 0;
    answeredQuestions = [];

    document.getElementById('scoreboard').innerHTML = '';
    document.getElementById('review-table').innerHTML = '';
    document.getElementById('player-btns').querySelectorAll('.btn')[0].classList.add('active'); //To prevent user from starting quiz without selecting players

    setPage('player-selection');
}

// Creates a leaderboard with players, displays the results page
function displayResults() {
    setPage('results');

    const scoreboard = document.getElementById('scoreboard');
    const leaderBoard = [...players].sort((a, b) => b.score - a.score);

    document.getElementById('results').querySelector('h2 span').textContent = leaderBoard[0].name;
    document.getElementById('results').querySelector('h2 span').style.color = leaderBoard[0].color;

    if (leaderBoard.length > 1 && leaderBoard[0].score == leaderBoard[1].score) {
        document.getElementById('results').querySelector('h2 span').textContent = '';
        document.getElementById('results').querySelector('h2').textContent = 'Tie!';
    }

    leaderBoard.forEach((player, index) => {
        const row = document.createElement('tr');

        const placeCell = document.createElement('td');
        placeCell.textContent = index + 1;
        row.appendChild(placeCell);

        const nameCell = document.createElement('td');
        nameCell.style.color = player.color;
        nameCell.textContent = player.name;
        row.appendChild(nameCell);
        
        const scoreCell = document.createElement('td');
        scoreCell.textContent = player.score;
        row.appendChild(scoreCell);

        scoreboard.appendChild(row);
    });
}

// Creates a table with answered questions
function createReview() {

    const reviewTable = document.getElementById('review-table');
    answeredQuestions.forEach((AnsweredQuestion) => {
        const row = document.createElement('tr');
        const questionCell = document.createElement('td');

        questionCell.setAttribute('colspan', '2');
        questionCell.textContent = AnsweredQuestion.question;

        row.appendChild(questionCell);
        reviewTable.appendChild(row);

        const correctRow = document.createElement('tr');
        const correctCell = document.createElement('td');

        correctCell.setAttribute('colspan', '2');
        correctCell.textContent = `Correct Answer: ${AnsweredQuestion.correctAnswer}`;
        correctCell.style.color = 'green';

        correctRow.appendChild(correctCell);
        reviewTable.appendChild(correctRow);
    
        const selectedRow = document.createElement('tr');
        const selectedCell = document.createElement('td');

        selectedCell.setAttribute('colspan', '2');
        selectedCell.textContent = `Your Answer: ${AnsweredQuestion.selectedAnswer || 'No answer selected'}`;
        selectedCell.style.color = AnsweredQuestion.selectedAnswer === AnsweredQuestion.correctAnswer ? 'green' : 'red';

        selectedRow.appendChild(selectedCell);
        reviewTable.appendChild(selectedRow);

        const playerRow = document.createElement('tr');
        const playerCell = document.createElement('td');

        playerCell.setAttribute('colspan', '2');
        playerCell.textContent = `Answered by: ${AnsweredQuestion.player}`;
        playerCell.style.color = AnsweredQuestion.playerColor;

        playerRow.appendChild(playerCell);
        reviewTable.appendChild(playerRow);

        delimiterRow = document.createElement('tr');
        const delimiterCell = document.createElement('td');

        delimiterCell.setAttribute('colspan', '2');
        delimiterCell.textContent = '';

        delimiterRow.appendChild(delimiterCell);
        reviewTable.appendChild(delimiterRow);
    });
}