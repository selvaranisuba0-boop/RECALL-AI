// RECALL AI - Main JavaScript


// LOAD SAVED DATA

let knowledgeList = JSON.parse(
    localStorage.getItem("recallKnowledge") || "[]"
);

let recallQuestions = JSON.parse(
    localStorage.getItem("recallQuestions") || "[]"
);

let revisions = JSON.parse(
    localStorage.getItem("recallRevisions") || "[]"
);


// QUIZ VARIABLES

let currentQuestion = 0;
let rememberedCount = 0;


// START LEARNING

function startLearning() {
    document.getElementById("recovery").scrollIntoView({
        behavior: "smooth"
    });
}


// MEMORY VAULT

function saveKnowledge() {

    const subject = document.getElementById("subjectInput").value.trim();
    const topic = document.getElementById("vaultTopic").value.trim();
    const description = document.getElementById("vaultDescription").value.trim();

    if (!subject || !topic || !description) {
        alert("Please fill all the fields!");
        return;
    }

    knowledgeList.push({
        id: Date.now(),
        subject: subject,
        topic: topic,
        description: description
    });

    localStorage.setItem(
        "recallKnowledge",
        JSON.stringify(knowledgeList)
    );

    document.getElementById("subjectInput").value = "";
    document.getElementById("vaultTopic").value = "";
    document.getElementById("vaultDescription").value = "";

    displayKnowledge();
    updateDashboard();

    alert("Knowledge saved successfully!");
}


function displayKnowledge() {

    const container = document.getElementById("savedTopics");

    if (!container) return;

    container.innerHTML = "";

    if (knowledgeList.length === 0) {
        container.textContent = "No saved knowledge yet.";
        return;
    }

    knowledgeList.forEach(item => {

        const card = document.createElement("div");
        card.className = "knowledge-card";

        const title = document.createElement("h3");
        title.textContent = item.topic;

        const subject = document.createElement("p");
        subject.textContent = "Subject: " + item.subject;

        const description = document.createElement("p");
        description.textContent = item.description;

        const remove = document.createElement("button");
        remove.textContent = "Delete";

        remove.onclick = function() {

            knowledgeList = knowledgeList.filter(
                x => x.id !== item.id
            );

            localStorage.setItem(
                "recallKnowledge",
                JSON.stringify(knowledgeList)
            );

            displayKnowledge();
            updateDashboard();
        };

        card.append(title, subject, description, remove);
        container.appendChild(card);
    });
}


// KNOWLEDGE RECOVERY

function recoverKnowledge() {

    const topic = document.getElementById("topicInput").value.trim();
    const result = document.getElementById("result");

    if (!topic) {
        result.textContent = "Please enter a topic!";
        return;
    }

    const found = knowledgeList.filter(item =>
        item.topic.toLowerCase().includes(topic.toLowerCase())
    );

    result.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = "🧠 Your Recovery Session";
    result.appendChild(heading);

    if (found.length > 0) {

        found.forEach(item => {

            const title = document.createElement("h3");
            title.textContent = "📚 " + item.topic;

            const subject = document.createElement("p");
            subject.textContent = "Subject: " + item.subject;

            const note = document.createElement("p");
            note.textContent = "Your saved notes: " + item.description;

            result.append(title, subject, note);
        });

    } else {

        const message = document.createElement("p");

        message.textContent =
            "This topic is not in your Memory Vault yet. Add your notes first.";

        result.appendChild(message);
    }

    const questions = [
        "What do you remember about this topic?",
        "Can you explain its important concepts?",
        "Can you give one example?",
        "What part do you need to revise?"
    ];

    const questionTitle = document.createElement("h3");
    questionTitle.textContent = "Recall Challenge";

    result.appendChild(questionTitle);

    questions.forEach((q, index) => {

        const p = document.createElement("p");
        p.textContent = (index + 1) + ". " + q;

        result.appendChild(p);
    });
}


// RECALL CHALLENGE

function addQuestion() {

    const question = document.getElementById("questionInput").value.trim();
    const answer = document.getElementById("answerInput").value.trim();

    if (!question || !answer) {
        alert("Please enter both question and answer!");
        return;
    }

    recallQuestions.push({
        id: Date.now(),
        question: question,
        answer: answer
    });

    localStorage.setItem(
        "recallQuestions",
        JSON.stringify(recallQuestions)
    );

    document.getElementById("questionInput").value = "";
    document.getElementById("answerInput").value = "";

    currentQuestion = 0;

    showQuestion();
    updateDashboard();

    alert("Question added successfully!");
}


function showQuestion() {

    const box = document.getElementById("quizContent");
    const progress = document.getElementById("quizProgress");

    if (!box || !progress) return;

    if (recallQuestions.length === 0) {

        box.textContent = "Add your first question to begin!";
        progress.textContent = "";

        return;
    }

    if (currentQuestion >= recallQuestions.length) {

        box.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = "🎉 Challenge Completed!";

        const message = document.createElement("p");

        message.textContent =
            "You remembered " + rememberedCount +
            " out of " + recallQuestions.length + " answers.";

        const restart = document.createElement("button");
        restart.textContent = "Try Again";
        restart.className = "primary-btn";
        restart.onclick = restartQuiz;

        box.append(heading, message, restart);

        progress.textContent = "Your session is complete!";

        return;
    }

    const item = recallQuestions[currentQuestion];

    box.innerHTML = "";

    const q = document.createElement("h3");
    q.textContent = item.question;

    const reveal = document.createElement("button");
    reveal.textContent = "Reveal Answer";
    reveal.className = "primary-btn";

    const answerBox = document.createElement("p");

    reveal.onclick = function() {
        answerBox.textContent = item.answer;
        reveal.disabled = true;
    };

    const yes = document.createElement("button");
    yes.textContent = "I Remembered ✓";

    const no = document.createElement("button");
    no.textContent = "Need Revision ↻";

    yes.onclick = function() {
        rememberedCount++;
        nextQuestion();
    };

    no.onclick = nextQuestion;

    box.append(q, reveal, answerBox, yes, no);

    progress.textContent =
        "Question " + (currentQuestion + 1) +
        " of " + recallQuestions.length;
}


function nextQuestion() {
    currentQuestion++;
    showQuestion();
}


function restartQuiz() {
    currentQuestion = 0;
    rememberedCount = 0;
    showQuestion();
}


// PERSONAL DASHBOARD

function updateDashboard() {

    // Welcome Dashboard
    document.getElementById("totalTopics").textContent = knowledgeList.length;

    document.getElementById("totalQuestions").textContent = recallQuestions.length;

    const subjects = [...new Set(
        knowledgeList.map(item => item.subject)
    )];

    document.getElementById("totalSubjects").textContent = subjects.length;

    document.getElementById("activityMessage").textContent =
        knowledgeList.length > 0
        ? "Great! Keep learning and recovering your knowledge."
        : "Start saving your knowledge to see your activity.";

    // Revision Dashboard
    const completed = revisions.filter(
        item => item.completed
    ).length;

    const pending = revisions.length - completed;

    const progress = revisions.length === 0
        ? 0
        : Math.round((completed / revisions.length) * 100);

    document.getElementById("completedRevisions").textContent = completed;

    document.getElementById("pendingRevisions").textContent = pending;

    document.getElementById("learningProgress").textContent = progress + "%";

    document.getElementById("progressBar").style.width = progress + "%";
}

// SMART REVISION PLANNER

function addRevision() {

    const topic = document.getElementById("revisionTopic").value.trim();

    const date = document.getElementById("revisionDate").value;

    if (!topic || !date) {
        alert("Please enter topic and date!");
        return;
    }

    revisions.push({
        id: Date.now(),
        topic: topic,
        date: date,
        completed: false
    });

    localStorage.setItem(
        "recallRevisions",
        JSON.stringify(revisions)
    );

    document.getElementById("revisionTopic").value = "";
    document.getElementById("revisionDate").value = "";

    displayRevisions();
  updateDashboard();

    alert("Revision reminder added successfully!");
}


function displayRevisions() {

    const container = document.getElementById("revisionItems");

    if (!container) return;

    container.innerHTML = "";

    if (revisions.length === 0) {

        container.textContent = "No revision reminders yet.";

        return;
    }

    revisions.forEach(item => {

        const card = document.createElement("div");
        card.className = "revision-card";

        const title = document.createElement("h3");
        title.textContent = item.topic;

        const date = document.createElement("p");
        date.textContent = "Revision Date: " + item.date;

        const status = document.createElement("p");

        status.textContent = item.completed
            ? "Completed ✓"
            : "Pending Revision";

        const complete = document.createElement("button");

        complete.textContent = item.completed
            ? "Completed"
            : "Mark Completed";

        complete.disabled = item.completed;

        complete.onclick = function() {

            item.completed = true;

            saveRevisions();
        };

        const remove = document.createElement("button");

        remove.textContent = "Delete";

        remove.onclick = function() {

            revisions = revisions.filter(
                r => r.id !== item.id
            );

            saveRevisions();
        };

        card.append(
            title,
            date,
            status,
            complete,
            remove
        );

        container.appendChild(card);
    });
}


function saveRevisions() {

    localStorage.setItem(
        "recallRevisions",
        JSON.stringify(revisions)
    );

    displayRevisions();
  updateDashboard();
}


// INITIALIZE ALL FEATURES

displayKnowledge();
showQuestion();
updateDashboard();
displayRevisions();








                      
