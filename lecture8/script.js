let students = JSON.parse(localStorage.getItem("students")) || [
  { name: "Ali", grade: 85, subject: "Math" },
  { name: "Sara", grade: 58, subject: "Physics" }
];

let currentFilter = "All";

const list = document.getElementById("list");
const stats = document.getElementById("stats");
const form = document.getElementById("student-form");
const nameInput = document.getElementById("name");
const gradeInput = document.getElementById("grade");
const subjectInput = document.getElementById("subject");

const filterBar = document.createElement("div");
list.before(filterBar);

function save() {
  localStorage.setItem("students", JSON.stringify(students));
}

function renderFilters() {
  filterBar.replaceChildren();

  const subjects = ["All", ...new Set(students.map((student) => student.subject))];

  subjects.forEach((subject) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = subject;
    button.addEventListener("click", () => {
      currentFilter = subject;
      render();
    });
    filterBar.appendChild(button);
  });

  const sortButton = document.createElement("button");
  sortButton.type = "button";
  sortButton.textContent = "Sort by grade";
  sortButton.addEventListener("click", () => {
    students = students.toSorted((a, b) => b.grade - a.grade);
    save();
    render();
  });
  filterBar.appendChild(sortButton);
}

function render() {
  renderFilters();
  list.replaceChildren();

  const visible = currentFilter === "All"
    ? students
    : students.filter((student) => student.subject === currentFilter);

  visible.forEach((student) => {
    const li = document.createElement("li");
    li.textContent = student.name + " - " + student.subject + " : " + student.grade;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      students.splice(students.indexOf(student), 1);
      save();
      render();
    });

    li.appendChild(deleteButton);
    list.appendChild(li);
  });

  updateStats();
}

function updateStats() {
  if (students.length === 0) {
    stats.textContent = "";
    return;
  }

  const total = students.reduce((sum, student) => sum + student.grade, 0);
  const average = total / students.length;
  const passing = students.filter((student) => student.grade >= 60).length;

  stats.textContent =
    "Average: " + average.toFixed(1) +
    " | Passing: " + passing + " of " + students.length;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const newStudent = {
    name: nameInput.value.trim(),
    grade: Number(gradeInput.value),
    subject: subjectInput.value.trim()
  };

  students.push(newStudent);
  save();
  form.reset();
  render();
});

render();